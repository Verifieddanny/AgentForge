"""FastAPI application — REST + WebSocket API for AgentForge."""

from __future__ import annotations

import asyncio
import json
import os
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ..engine.agent_runtime import AgentRuntime, ToolRegistry
from ..engine.models import (
    AgentDefinition,
    EdgeDefinition,
    NodeDefinition,
    TraceEvent,
    WorkflowDefinition,
)
from ..config import settings
from ..engine.orchestrator import Orchestrator
from ..engine.resilience import BreakerRegistry, RetryPolicy
from ..engine.workflow_store import WorkflowStore
from ..tools.builtin import register_builtin_tools


class AppState:
    store: WorkflowStore
    orchestrator: Orchestrator
    runtime: AgentRuntime
    tool_registry: ToolRegistry
    ws_clients: list[WebSocket]


state = AppState()


@asynccontextmanager
async def lifespan(app: FastAPI):
    state.store = WorkflowStore()
    state.tool_registry = ToolRegistry()
    register_builtin_tools(state.tool_registry)
    state.ws_clients = []

    async def runtime_event(run_id, node_id, event_type, data):
        await state.orchestrator._emit(
            TraceEvent(workflow_run_id=run_id, node_id=node_id, event_type=event_type, data=data)
        )

    state.runtime = AgentRuntime(
        api_key=settings.anthropic_api_key or os.environ.get("ANTHROPIC_API_KEY") or None,
        tool_registry=state.tool_registry,
        breakers=BreakerRegistry(
            failure_threshold=settings.breaker_failure_threshold,
            recovery_timeout=settings.breaker_recovery_timeout,
        ),
        event_sink=runtime_event,
    )

    async def agent_executor(agent_def, context, run_id):
        return await state.runtime.execute(agent_def, context, run_id)

    state.orchestrator = Orchestrator(
        agent_executor=agent_executor,
        retry_policy=RetryPolicy(
            max_attempts=settings.retry_max_attempts,
            base_delay=settings.retry_base_delay,
            max_delay=settings.retry_max_delay,
        ),
    )

    async def broadcast_event(event: TraceEvent):
        data = json.dumps(event.model_dump(), default=str)
        dead = []
        for ws in state.ws_clients:
            try:
                await ws.send_text(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            state.ws_clients.remove(ws)

    state.orchestrator.on_event(broadcast_event)

    _seed_demo_workflow()

    yield


def _seed_demo_workflow():
    intake = AgentDefinition(
        id="intake-agent",
        name="Intake Agent",
        role="Classify and extract key information from incoming support tickets",
        system_prompt="You are a support intake specialist. Classify the ticket by category (billing, technical, account, general) and urgency (low, medium, high, critical). Extract the core issue in one sentence. Output valid JSON with keys: category, urgency, summary, customer_name.",
        tools=[],
    )
    research = AgentDefinition(
        id="research-agent",
        name="Research Agent",
        role="Research the issue and find relevant documentation or past resolutions",
        system_prompt="You are a support research agent. Given a classified ticket, search for relevant solutions. Use the knowledge base and past ticket data to find the best resolution path. Output JSON with keys: found_solution (bool), solution_steps (list), confidence (0-1), references (list).",
        tools=[],
    )
    resolver = AgentDefinition(
        id="resolver-agent",
        name="Resolution Agent",
        role="Craft the resolution and prepare the response",
        system_prompt="You are a support resolution specialist. Given the research findings, craft a clear, empathetic resolution. If no solution exists, prepare an escalation. Output JSON with keys: resolution_type (resolved/escalated), response_text, actions_taken (list), follow_up_needed (bool).",
        tools=[],
    )
    qa = AgentDefinition(
        id="qa-agent",
        name="QA Agent",
        role="Verify the quality and completeness of the resolution",
        system_prompt="You are a quality assurance agent. Review the proposed resolution for completeness, accuracy, tone, and customer satisfaction potential. Score it and suggest improvements. Output JSON with keys: quality_score (1-10), tone_appropriate (bool), improvements (list), approved (bool).",
        tools=[],
    )

    agents = {a.id: a for a in [intake, research, resolver, qa]}

    nodes = [
        NodeDefinition(id="trigger", type="trigger", config={"label": "New Ticket"}, position={"x": 50, "y": 200}),
        NodeDefinition(id="intake", type="agent", agent_id="intake-agent", config={"label": "Classify Ticket"}, position={"x": 250, "y": 200}),
        NodeDefinition(id="research", type="agent", agent_id="research-agent", config={"label": "Research Issue"}, position={"x": 450, "y": 200}),
        NodeDefinition(id="resolve", type="agent", agent_id="resolver-agent", config={"label": "Craft Resolution"}, position={"x": 650, "y": 200}),
        NodeDefinition(id="qa", type="agent", agent_id="qa-agent", config={"label": "Quality Check"}, position={"x": 850, "y": 200}),
        NodeDefinition(id="output", type="output", config={"label": "Send Response"}, position={"x": 1050, "y": 200}),
    ]

    edges = [
        EdgeDefinition(source="trigger", target="intake", label="incoming"),
        EdgeDefinition(source="intake", target="research", label="classified"),
        EdgeDefinition(source="research", target="resolve", label="researched"),
        EdgeDefinition(source="resolve", target="qa", label="resolved"),
        EdgeDefinition(source="qa", target="output", label="approved"),
    ]

    workflow = WorkflowDefinition(
        id="demo-support-pipeline",
        name="Autonomous Support Resolution",
        description="End-to-end AI-powered customer support pipeline: intake → research → resolve → QA → respond",
        nodes=nodes,
        edges=edges,
        agents=agents,
    )
    state.store.save_workflow(workflow)


app = FastAPI(
    title="AgentForge",
    description="Autonomous Multi-Agent Orchestration Platform",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- REST endpoints ---

@app.get("/api/health")
async def health():
    return {"status": "healthy", "version": "0.1.0"}


@app.get("/api/workflows")
async def list_workflows():
    workflows = state.store.list_workflows()
    return {"workflows": [w.model_dump() for w in workflows]}


@app.get("/api/workflows/{workflow_id}")
async def get_workflow(workflow_id: str):
    wf = state.store.get_workflow(workflow_id)
    if not wf:
        raise HTTPException(404, "Workflow not found")
    return wf.model_dump()


class CreateWorkflowRequest(BaseModel):
    name: str
    description: str = ""
    nodes: list[dict[str, Any]] = []
    edges: list[dict[str, Any]] = []
    agents: dict[str, dict[str, Any]] = {}


@app.post("/api/workflows")
async def create_workflow(req: CreateWorkflowRequest):
    nodes = [NodeDefinition(**n) for n in req.nodes]
    edges = [EdgeDefinition(**e) for e in req.edges]
    agents = {k: AgentDefinition(**v) for k, v in req.agents.items()}
    wf = WorkflowDefinition(
        name=req.name,
        description=req.description,
        nodes=nodes,
        edges=edges,
        agents=agents,
    )
    state.store.save_workflow(wf)
    return {"id": wf.id, "name": wf.name}


class RunWorkflowRequest(BaseModel):
    input_data: dict[str, Any] = {}


@app.post("/api/workflows/{workflow_id}/run")
async def run_workflow(workflow_id: str, req: RunWorkflowRequest):
    wf = state.store.get_workflow(workflow_id)
    if not wf:
        raise HTTPException(404, "Workflow not found")

    run = await state.orchestrator.execute(wf, req.input_data)
    state.store.save_run(run)
    return run.model_dump()


@app.get("/api/runs")
async def list_runs(workflow_id: str | None = None):
    runs = state.store.list_runs(workflow_id)
    return {"runs": [r.model_dump() for r in runs]}


@app.get("/api/runs/{run_id}")
async def get_run(run_id: str):
    run = state.store.get_run(run_id)
    if not run:
        raise HTTPException(404, "Run not found")
    return run.model_dump()


@app.get("/api/agents")
async def list_agents():
    all_agents = []
    for wf in state.store.list_workflows():
        for agent in wf.agents.values():
            all_agents.append(agent.model_dump())
    return {"agents": all_agents}


@app.get("/api/tools")
async def list_tools():
    return {"tools": state.tool_registry.names}


@app.get("/api/resilience")
async def resilience():
    """Retry policy and live circuit-breaker state for every tool and model."""
    return {
        "retry_policy": state.orchestrator.retry_policy.to_dict(),
        "circuit_breakers": state.runtime.breakers.snapshot(),
    }


# --- WebSocket for real-time traces ---

@app.websocket("/ws/traces")
async def traces_ws(websocket: WebSocket):
    await websocket.accept()
    state.ws_clients.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if websocket in state.ws_clients:
            state.ws_clients.remove(websocket)
