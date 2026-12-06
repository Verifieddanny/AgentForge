# AgentForge — Demo Video Script
**Format:** Landscape (16:9), 2-3 minutes
**Voice:** Female narrator, warm and professional
**Style:** Screen recordings + motion graphics overlay

---

## SCENE 1: The Problem (0:00 – 0:25)
*[Screen: Slack notifications piling up, support ticket dashboard overwhelmed]*

**NARRATOR:**
"Picture this. It's Monday morning, and your support inbox has 200 unread tickets. Your team is already stretched thin. A billing complaint sits next to a critical outage report — and nobody's triaged them yet.

Now imagine you could hand that entire queue to a team of AI agents that classify, research, resolve, and quality-check every single ticket — autonomously, in seconds."

---

## SCENE 2: Introducing AgentForge (0:25 – 0:45)
*[Transition to AgentForge landing page — scroll through hero, flow demo, features]*

**NARRATOR:**
"Meet AgentForge — an autonomous multi-agent orchestration platform. Instead of one AI doing everything, AgentForge lets you design pipelines of specialized agents, each with its own role, tools, and decision-making ability. Think of it as building a dream team — except every member is an AI that never sleeps."

---

## SCENE 3: How It Works (0:45 – 1:20)
*[Screen: Dashboard → Workflows page, showing the Support Resolution Pipeline]*

**NARRATOR:**
"Here's how it works. You design a workflow as a directed acyclic graph — a DAG. Each node is an agent with a specific job."

*[Zoom into the pipeline nodes: Trigger → Intake → Research → Resolve → QA → Output]*

"In this demo pipeline, a support ticket comes in and flows through four agents. The Intake Agent classifies it by urgency and category. The Research Agent searches for relevant solutions. The Resolution Agent drafts a response. And the QA Agent reviews it for quality before it goes out."

*[Click "Run" button on the workflow]*

"One click — and the entire pipeline executes autonomously."

---

## SCENE 4: Real-Time Traces (1:20 – 1:50)
*[Screen: Traces page showing live WebSocket events streaming in]*

**NARRATOR:**
"But what makes AgentForge different from a black box? Full observability. Every decision, every tool call, every agent handoff is streamed in real-time to your dashboard via WebSocket.

You can see exactly what each agent decided, why it chose a particular path, and how long each step took. No guessing. No blind spots."

*[Highlight trace events: node_started, agent_executed, node_completed]*

---

## SCENE 5: Under the Hood (1:50 – 2:15)
*[Screen: Architecture diagram from README, then code snippets]*

**NARRATOR:**
"Under the hood, AgentForge is built for production. The backend runs on FastAPI with an async orchestration engine. Each agent uses Claude's tool-calling API for autonomous reasoning. There's built-in fault tolerance — automatic retries with exponential backoff and circuit breakers.

And the frontend? Next.js with real-time GSAP animations and a design system that doesn't look like it was built in a weekend."

---

## SCENE 6: The Bigger Picture (2:15 – 2:40)
*[Screen: Agents page showing the 4 configured agents, then Tools page]*

**NARRATOR:**
"This isn't just a demo. AgentForge is a framework. Swap out the support agents for DevOps agents, sales agents, or content pipeline agents. Add custom tools — web search, HTTP requests, database queries. The orchestrator doesn't care what the agents do, it just makes sure they do it reliably, in the right order, at scale."

---

## SCENE 7: Call to Action (2:40 – 2:55)
*[Screen: Landing page CTA section, then GitHub repo]*

**NARRATOR:**
"AgentForge. Because the future of AI isn't one model doing everything — it's teams of agents, working together, autonomously.

Built with Claude, FastAPI, and Next.js for the Zyrelyx Global AI Hackathon 2026."

*[Logo + tagline fade in]*

---

## Production Notes

### Recommended Tools for Recording
- **HeyGen** or **Synthesia** — AI avatar + voice (female presenter)
- **Loom** — screen recording with voiceover
- **ElevenLabs** — generate the voiceover audio from this script, then overlay on screen recording
- **ScreenStudio** — polished screen recording with auto-zoom

### Recording Checklist
1. Record landing page scroll-through (hero → features → CTA)
2. Record dashboard overview with stat cards
3. Record workflows page, click into pipeline
4. Record clicking "Run" on a workflow
5. Record traces page with live events streaming
6. Record agents page showing all 4 agents
7. Record tools page

### Suggested Background Music
- Lo-fi ambient / soft electronic (royalty-free)
- Keep volume at ~15% under narration
