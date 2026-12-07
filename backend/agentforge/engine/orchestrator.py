"""Core workflow orchestrator — executes agent DAGs with parallel support and fault tolerance."""

from __future__ import annotations

import asyncio
import time
from datetime import datetime, timezone
from typing import Any, Callable

import structlog

from .models import (
    EdgeDefinition,
    NodeDefinition,
    NodeType,
    TaskResult,
    TaskStatus,
    TraceEvent,
    WorkflowDefinition,
    WorkflowRun,
    WorkflowStatus,
)
from .resilience import RetryPolicy

logger = structlog.get_logger()


class Orchestrator:
    def __init__(
        self,
        agent_executor: Callable | None = None,
        max_retries: int = 3,
        retry_delay: float = 1.0,
        retry_policy: RetryPolicy | None = None,
        sleep: Callable = asyncio.sleep,
    ):
        self._agent_executor = agent_executor
        self.retry_policy = retry_policy or RetryPolicy(max_attempts=max_retries, base_delay=retry_delay)
        self._sleep = sleep
        self._event_handlers: list[Callable] = []
        self._active_runs: dict[str, WorkflowRun] = {}

    def on_event(self, handler: Callable) -> None:
        self._event_handlers.append(handler)

    async def _emit(self, event: TraceEvent) -> None:
        for handler in self._event_handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    await handler(event)
                else:
                    handler(event)
            except Exception:
                logger.exception("event_handler_error", event_id=event.id)

    def _build_adjacency(
        self, workflow: WorkflowDefinition
    ) -> tuple[dict[str, list[EdgeDefinition]], dict[str, list[str]]]:
        forward: dict[str, list[EdgeDefinition]] = {}
        reverse: dict[str, list[str]] = {}
        for edge in workflow.edges:
            forward.setdefault(edge.source, []).append(edge)
            reverse.setdefault(edge.target, []).append(edge.source)
        return forward, reverse

    def _find_start_nodes(
        self, workflow: WorkflowDefinition, reverse: dict[str, list[str]]
    ) -> list[str]:
        all_ids = {n.id for n in workflow.nodes}
        targets = {src for sources in reverse.values() for src in sources}
        return [nid for nid in all_ids if nid not in reverse or not reverse.get(nid)]

    async def execute(
        self,
        workflow: WorkflowDefinition,
        input_data: dict[str, Any] | None = None,
    ) -> WorkflowRun:
        run = WorkflowRun(
            workflow_id=workflow.id,
            input_data=input_data or {},
        )
        self._active_runs[run.id] = run

        await self._emit(
            TraceEvent(
                workflow_run_id=run.id,
                node_id="__orchestrator__",
                event_type="workflow_started",
                data={"workflow_name": workflow.name, "input": input_data},
            )
        )

        node_map = {n.id: n for n in workflow.nodes}
        forward, reverse = self._build_adjacency(workflow)
        start_nodes = self._find_start_nodes(workflow, reverse)

        completed: set[str] = set()
        context: dict[str, Any] = {"input": input_data or {}, "results": {}}

        try:
            await self._execute_nodes(
                run, workflow, node_map, forward, reverse, start_nodes, completed, context
            )
            run.status = WorkflowStatus.COMPLETED
        except Exception as exc:
            run.status = WorkflowStatus.FAILED
            run.error = str(exc)
            logger.exception("workflow_failed", run_id=run.id)
        finally:
            run.completed_at = datetime.now(timezone.utc)
            await self._emit(
                TraceEvent(
                    workflow_run_id=run.id,
                    node_id="__orchestrator__",
                    event_type="workflow_completed",
                    data={"status": run.status.value, "error": run.error},
                )
            )

        return run

    async def _execute_nodes(
        self,
        run: WorkflowRun,
        workflow: WorkflowDefinition,
        node_map: dict[str, NodeDefinition],
        forward: dict[str, list[EdgeDefinition]],
        reverse: dict[str, list[str]],
        ready: list[str],
        completed: set[str],
        context: dict[str, Any],
    ) -> None:
        while ready:
            tasks = []
            for node_id in ready:
                node = node_map[node_id]
                tasks.append(self._execute_node(run, workflow, node, context))

            results = await asyncio.gather(*tasks, return_exceptions=True)

            next_ready = []
            for node_id, result in zip(ready, results):
                if isinstance(result, Exception):
                    run.results[node_id] = TaskResult(
                        task_id=node_id,
                        node_id=node_id,
                        status=TaskStatus.FAILED,
                        error=str(result),
                    )
                    raise result

                completed.add(node_id)
                context["results"][node_id] = result

                for edge in forward.get(node_id, []):
                    target = edge.target
                    deps = reverse.get(target, [])
                    if all(d in completed for d in deps):
                        if edge.condition:
                            if self._evaluate_condition(edge.condition, context):
                                next_ready.append(target)
                        else:
                            next_ready.append(target)

            ready = list(set(next_ready))

    async def _execute_node(
        self,
        run: WorkflowRun,
        workflow: WorkflowDefinition,
        node: NodeDefinition,
        context: dict[str, Any],
    ) -> Any:
        await self._emit(
            TraceEvent(
                workflow_run_id=run.id,
                node_id=node.id,
                event_type="node_started",
                data={"type": node.type.value, "config": node.config},
            )
        )

        start = time.monotonic()
        result = None

        try:
            if node.type == NodeType.AGENT:
                result = await self._run_agent_node(run, workflow, node, context)
            elif node.type == NodeType.CONDITION:
                result = self._evaluate_condition(
                    node.config.get("expression", "true"), context
                )
            elif node.type == NodeType.PARALLEL:
                result = dict(context.get("results", {}))  # copy: storing the live dict in itself makes it circular
            elif node.type == NodeType.MERGE:
                merge_keys = node.config.get("merge_keys", [])
                result = {k: context["results"].get(k) for k in merge_keys}
            elif node.type == NodeType.OUTPUT:
                result = dict(context.get("results", {}))  # copy: storing the live dict in itself makes it circular
            else:
                result = None

            duration = (time.monotonic() - start) * 1000
            task_result = TaskResult(
                task_id=node.id,
                node_id=node.id,
                status=TaskStatus.COMPLETED,
                output=result,
                duration_ms=duration,
                started_at=datetime.now(timezone.utc),
                completed_at=datetime.now(timezone.utc),
            )
            run.results[node.id] = task_result

            await self._emit(
                TraceEvent(
                    workflow_run_id=run.id,
                    node_id=node.id,
                    event_type="node_completed",
                    data={"duration_ms": duration},
                )
            )

            return result

        except Exception as exc:
            duration = (time.monotonic() - start) * 1000
            await self._emit(
                TraceEvent(
                    workflow_run_id=run.id,
                    node_id=node.id,
                    event_type="node_failed",
                    data={"error": str(exc), "duration_ms": duration},
                )
            )
            raise

    async def _run_agent_node(
        self,
        run: WorkflowRun,
        workflow: WorkflowDefinition,
        node: NodeDefinition,
        context: dict[str, Any],
    ) -> Any:
        agent_id = node.agent_id
        if not agent_id or agent_id not in workflow.agents:
            raise ValueError(f"Agent '{agent_id}' not found in workflow")

        agent_def = workflow.agents[agent_id]
        if not self._agent_executor:
            return {"message": f"Agent '{agent_def.name}' executed (no executor configured)"}

        policy = self.retry_policy
        for attempt in range(1, policy.max_attempts + 1):
            try:
                result = await self._agent_executor(agent_def, context, run.id)
            except Exception as exc:
                retryable = policy.is_retryable(exc)
                if not retryable or attempt >= policy.max_attempts:
                    await self._emit(
                        TraceEvent(
                            workflow_run_id=run.id,
                            node_id=node.id,
                            event_type="agent_gave_up",
                            data={
                                "agent": agent_def.name,
                                "attempts": attempt,
                                "retryable": retryable,
                                "error": str(exc),
                            },
                        )
                    )
                    raise
                delay = policy.backoff(attempt)
                run.results[node.id] = TaskResult(
                    task_id=node.id,
                    node_id=node.id,
                    status=TaskStatus.RETRYING,
                    error=str(exc),
                )
                await self._emit(
                    TraceEvent(
                        workflow_run_id=run.id,
                        node_id=node.id,
                        event_type="agent_retry",
                        data={
                            "agent": agent_def.name,
                            "attempt": attempt,
                            "next_attempt": attempt + 1,
                            "max_attempts": policy.max_attempts,
                            "backoff_ms": round(delay * 1000),
                            "error": str(exc),
                        },
                    )
                )
                logger.warning("agent_retry", agent=agent_def.name, attempt=attempt, delay=delay, error=str(exc))
                await self._sleep(delay)
                continue

            await self._emit(
                TraceEvent(
                    workflow_run_id=run.id,
                    node_id=node.id,
                    event_type="agent_executed",
                    data={"agent": agent_def.name, "attempt": attempt},
                )
            )
            return result

    @staticmethod
    def _evaluate_condition(expression: str, context: dict[str, Any]) -> bool:
        try:
            safe_globals = {"__builtins__": {}}
            return bool(eval(expression, safe_globals, {"ctx": context}))
        except Exception:
            return False

    def get_run(self, run_id: str) -> WorkflowRun | None:
        return self._active_runs.get(run_id)

    def cancel_run(self, run_id: str) -> bool:
        run = self._active_runs.get(run_id)
        if run and run.status == WorkflowStatus.RUNNING:
            run.status = WorkflowStatus.CANCELLED
            return True
        return False
