# AgentForge — Autonomous Multi-Agent Orchestration Platform

AgentForge is a production-grade platform for designing, deploying, and monitoring autonomous multi-agent AI workflows. Build agent pipelines visually, execute them with fault tolerance, and observe every decision in real-time.

## Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (Next.js 14)"]
        LP[Landing Page]
        DB[Dashboard]
        TR[Trace Viewer]
        WB[Workflow Builder]
    end

    subgraph Backend["Backend (FastAPI)"]
        ORCH[Orchestrator<br/>DAG Executor]
        ART[Agent Runtime<br/>Claude API]
        TOOL[Tool Registry<br/>Plug-ins]
        WS[Workflow Store]
        EVT[Trace Events]
        STATE[State Manager]
    end

    Frontend -->|REST + WebSocket| Backend
    ORCH --> ART
    ART --> TOOL
    ORCH --> WS
    ORCH --> EVT
    ART --> STATE
```

## Execution Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as FastAPI
    participant O as Orchestrator
    participant A as Agent Runtime
    participant C as Claude API
    participant T as Tool Registry

    U->>API: POST /workflows/{id}/run
    API->>O: execute(workflow, input_data)
    O->>O: Build DAG, find start nodes

    loop For each node layer
        O->>A: run_agent_node(node)
        A->>C: messages.create(prompt, tools)
        C-->>A: Response + tool_calls

        opt Tool calls present
            A->>T: execute_tool(name, params)
            T-->>A: Tool result
            A->>C: Continue with tool result
            C-->>A: Final response
        end

        A-->>O: TaskResult
        O-->>API: TraceEvent (via WebSocket)
    end

    O-->>API: WorkflowRun complete
    API-->>U: Trace stream + results
```

## Demo Workflow: Support Resolution Pipeline

```mermaid
graph LR
    TRIGGER([Ticket In]) --> INTAKE

    subgraph Pipeline
        INTAKE[Intake Agent<br/>Classify & Triage]
        RESEARCH[Research Agent<br/>Knowledge Search]
        RESOLVE[Resolution Agent<br/>Draft Response]
        QA[QA Agent<br/>Quality Check]
    end

    INTAKE --> RESEARCH
    RESEARCH --> RESOLVE
    RESOLVE --> QA
    QA --> OUTPUT([Response Out])

    style INTAKE fill:#818cf8,stroke:#6366f1,color:#fff
    style RESEARCH fill:#818cf8,stroke:#6366f1,color:#fff
    style RESOLVE fill:#818cf8,stroke:#6366f1,color:#fff
    style QA fill:#818cf8,stroke:#6366f1,color:#fff
```

## Key Features

- **Visual Workflow Builder** — Design agent pipelines as DAGs with drag-and-drop
- **Autonomous Execution** — Agents operate independently with their own tools and decision-making
- **Real-time Traces** — Full observability via WebSocket streaming to your dashboard
- **Fault Tolerance** — Automatic retries, circuit breakers, exponential backoff
- **Tool Registry** — Plug-and-play tools (web search, HTTP, code execution, file ops)
- **State & Memory** — Persistent agent context across workflow runs

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Engine | Claude API (Anthropic) |
| Backend | Python, FastAPI, Pydantic |
| Frontend | Next.js 14, React 18, TypeScript |
| Animations | GSAP, ScrollTrigger |
| Icons | HugeIcons |
| Styling | Tailwind CSS |
| Real-time | WebSocket |
| State | In-memory (Redis-ready) |

## Quick Start

### Backend
```bash
cd backend
pip install -e .
python run.py
# API available at http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/workflows` | List all workflows |
| POST | `/api/workflows` | Create a workflow |
| POST | `/api/workflows/{id}/run` | Execute a workflow |
| GET | `/api/runs` | List execution runs |
| GET | `/api/agents` | List all agents |
| GET | `/api/tools` | List registered tools |
| WS | `/ws/traces` | Real-time trace stream |

## Judging Criteria Alignment

- **Technical Architecture (35%)** — Multi-agent DAG orchestrator with fault tolerance, tool registry, state management, and WebSocket trace streaming
- **Innovation (25%)** — Production-grade orchestration framework, not a prompt wrapper
- **Real-World Utility (25%)** — Any team can deploy autonomous agent workflows for support, ops, or dev pipelines
- **Demo Clarity (15%)** — Live dashboard with real-time trace visualization and one-click workflow execution

## License

MIT

---

Built for the **Zyrelyx Global AI Hackathon 2026**
