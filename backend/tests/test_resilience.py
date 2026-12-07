"""Retries with exponential backoff, circuit breakers, and tool isolation."""

import asyncio
from types import SimpleNamespace

import pytest

from agentforge.engine.agent_runtime import AgentRuntime, ToolRegistry
from agentforge.engine.models import (
    AgentDefinition,
    NodeDefinition,
    NodeType,
    TaskStatus,
    ToolDefinition,
    WorkflowDefinition,
    WorkflowStatus,
)
from agentforge.engine.orchestrator import Orchestrator
from agentforge.engine.resilience import (
    BreakerRegistry,
    CircuitBreaker,
    CircuitOpenError,
    CircuitState,
    NonRetryableError,
    RetryPolicy,
)


class Clock:
    def __init__(self):
        self.t = 0.0

    def __call__(self):
        return self.t


# ---------- backoff ----------

def test_backoff_is_exponential_and_capped():
    p = RetryPolicy(base_delay=1.0, multiplier=2.0, max_delay=5.0, jitter=False)
    assert [p.backoff(n) for n in range(1, 6)] == [1.0, 2.0, 4.0, 5.0, 5.0]


def test_backoff_jitter_stays_in_range():
    p = RetryPolicy(base_delay=1.0, multiplier=2.0, max_delay=30.0)
    for n in range(1, 6):
        cap = min(30.0, 2.0 ** (n - 1))
        assert all(cap / 2 <= p.backoff(n) <= cap for _ in range(50))


# ---------- circuit breaker ----------

def test_breaker_opens_after_threshold_then_recovers():
    clock = Clock()
    b = CircuitBreaker("tool:web_search", failure_threshold=3, recovery_timeout=10, clock=clock)
    for _ in range(2):
        assert b.allow()
        b.record_failure("boom")
    assert b.state == CircuitState.CLOSED
    b.record_failure("boom")
    assert b.state == CircuitState.OPEN
    assert not b.allow()
    with pytest.raises(CircuitOpenError):
        b.check()

    clock.t = 10.5                      # cooldown over -> one trial call allowed
    assert b.allow()
    assert b.state == CircuitState.HALF_OPEN
    assert not b.allow()                # only one trial at a time
    b.record_success()
    assert b.state == CircuitState.CLOSED and b.consecutive_failures == 0


def test_half_open_failure_reopens():
    clock = Clock()
    b = CircuitBreaker("model:x", failure_threshold=1, recovery_timeout=5, clock=clock)
    b.record_failure("down")
    clock.t = 6
    assert b.allow()
    b.record_failure("still down")
    assert b.state == CircuitState.OPEN and b.retry_in() == 5


def test_success_resets_failure_streak():
    b = CircuitBreaker("tool:x", failure_threshold=3)
    b.record_failure(); b.record_failure(); b.record_success(); b.record_failure()
    assert b.state == CircuitState.CLOSED


# ---------- orchestrator retries ----------

def _workflow():
    agent = AgentDefinition(id="a1", name="Flaky", role="r", system_prompt="s")
    node = NodeDefinition(id="n1", type=NodeType.AGENT, agent_id="a1")
    return WorkflowDefinition(name="wf", nodes=[node], agents={"a1": agent})


def _orchestrator(executor, attempts=3):
    sleeps = []

    async def fake_sleep(d):
        sleeps.append(d)

    orch = Orchestrator(agent_executor=executor, sleep=fake_sleep,
                        retry_policy=RetryPolicy(max_attempts=attempts, base_delay=1.0, jitter=False))
    events = []
    orch.on_event(lambda e: events.append(e))
    return orch, sleeps, events


def test_agent_retried_with_exponential_backoff_then_succeeds():
    calls = {"n": 0}

    async def executor(agent, ctx, run_id):
        calls["n"] += 1
        if calls["n"] < 3:
            raise ConnectionError("upstream timeout")
        return {"output": "ok"}

    orch, sleeps, events = _orchestrator(executor)
    run = asyncio.run(orch.execute(_workflow()))
    assert run.status == WorkflowStatus.COMPLETED
    assert run.results["n1"].status == TaskStatus.COMPLETED
    assert sleeps == [1.0, 2.0]
    retries = [e for e in events if e.event_type == "agent_retry"]
    assert [e.data["backoff_ms"] for e in retries] == [1000, 2000]
    assert next(e for e in events if e.event_type == "agent_executed").data["attempt"] == 3


def test_agent_gives_up_after_max_attempts():
    async def executor(agent, ctx, run_id):
        raise ConnectionError("down")

    orch, sleeps, events = _orchestrator(executor, attempts=3)
    run = asyncio.run(orch.execute(_workflow()))
    assert run.status == WorkflowStatus.FAILED
    assert len(sleeps) == 2
    assert any(e.event_type == "agent_gave_up" and e.data["attempts"] == 3 for e in events)


def test_non_retryable_error_fails_fast():
    async def executor(agent, ctx, run_id):
        raise NonRetryableError("bad config")

    orch, sleeps, events = _orchestrator(executor)
    run = asyncio.run(orch.execute(_workflow()))
    assert run.status == WorkflowStatus.FAILED and sleeps == []


# ---------- runtime: breakers isolate tools and the model ----------

def _block(**kw):
    return SimpleNamespace(**kw)


class FakeClient:
    """Asks for the `flaky` tool `tool_rounds` times, then answers."""

    def __init__(self, tool_rounds=5, fail_model=False):
        self.tool_rounds = tool_rounds
        self.fail_model = fail_model
        self.calls = 0
        self.messages = SimpleNamespace(create=self.create)

    async def create(self, **kwargs):
        self.calls += 1
        if self.fail_model:
            raise ConnectionError("overloaded")
        usage = SimpleNamespace(input_tokens=1, output_tokens=1)
        if self.calls <= self.tool_rounds:
            return SimpleNamespace(stop_reason="tool_use", usage=usage, content=[
                _block(type="tool_use", id=f"t{self.calls}", name="flaky", input={})])
        return SimpleNamespace(stop_reason="end_turn", usage=usage,
                               content=[_block(type="text", text="done")])


def _runtime(client, threshold=3):
    reg = ToolRegistry()
    hits = {"n": 0}

    def flaky():
        hits["n"] += 1
        raise RuntimeError("503 from upstream")

    reg.register("flaky", flaky)
    events = []

    async def sink(run_id, node_id, event_type, data):
        events.append(event_type)

    rt = AgentRuntime(tool_registry=reg, breakers=BreakerRegistry(failure_threshold=threshold),
                      event_sink=sink)
    rt._client = client
    agent = AgentDefinition(id="a1", name="A", role="r", system_prompt="s", max_iterations=10,
                            tools=[ToolDefinition(name="flaky", description="d")])
    return rt, agent, hits, events


def test_failing_tool_is_isolated_by_circuit_breaker():
    rt, agent, hits, events = _runtime(FakeClient(tool_rounds=5), threshold=3)
    result = asyncio.run(rt.execute(agent, {}, run_id="r1"))
    assert result["output"] == "done"
    assert hits["n"] == 3                          # 4th and 5th calls never reach the tool
    assert [c.get("circuit_open", False) for c in result["tool_calls"]] == [False] * 3 + [True] * 2
    assert "circuit_opened" in events and "circuit_rejected" in events
    assert rt.breakers.get("tool:flaky").state == CircuitState.OPEN


def test_model_breaker_fails_fast_once_open():
    client = FakeClient(fail_model=True)
    rt, agent, _, events = _runtime(client, threshold=2)
    for _ in range(2):
        with pytest.raises(ConnectionError):
            asyncio.run(rt.execute(agent, {}, run_id="r1"))
    with pytest.raises(CircuitOpenError):
        asyncio.run(rt.execute(agent, {}, run_id="r1"))
    assert client.calls == 2                       # third run never hit the API
    assert "circuit_opened" in events


def test_output_node_result_is_serializable():
    """Regression: the output node used to store the live results dict inside itself (500 on /run)."""
    agent = AgentDefinition(id="a1", name="A", role="r", system_prompt="s")
    wf = WorkflowDefinition(
        name="wf",
        nodes=[NodeDefinition(id="n1", type=NodeType.AGENT, agent_id="a1"),
               NodeDefinition(id="out", type=NodeType.OUTPUT)],
        edges=[{"source": "n1", "target": "out"}],
        agents={"a1": agent},
    )
    run = asyncio.run(Orchestrator().execute(wf))
    assert run.status == WorkflowStatus.COMPLETED
    run.model_dump_json()
