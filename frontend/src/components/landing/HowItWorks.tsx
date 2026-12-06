"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    num: "01",
    title: "Define your agents",
    description: "Create specialized AI agents with custom system prompts, tools, and guardrails. Each agent is an autonomous unit.",
    code: `agent = AgentDefinition(
  name="Research Agent",
  role="Find relevant solutions",
  tools=["web_search", "http_request"],
  model="claude-sonnet-4"
)`,
  },
  {
    num: "02",
    title: "Wire the pipeline",
    description: "Connect agents in a DAG — sequential, parallel, or conditional. Visual builder or code API, your choice.",
    code: `workflow = WorkflowDefinition(
  nodes=[trigger, intake, research,
         resolve, qa, output],
  edges=[
    Edge(intake, research),
    Edge(research, resolve),
  ]
)`,
  },
  {
    num: "03",
    title: "Execute & observe",
    description: "Hit run and watch agents collaborate in real-time. Full traces, tool call logs, and metrics streamed to your dashboard.",
    code: `run = await orchestrator.execute(
  workflow,
  input_data={"ticket": ticket}
)
# WebSocket traces streaming
# Auto-retries on failure
# Full execution observability`,
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".step-block",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-[12px] text-[#818cf8] font-mono mb-3 tracking-wider uppercase">
            02 / setup
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Three steps between you and<br />autonomous agents.
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            No SDK rewrite. No vendor lock-in. Just orchestration that works.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((step, i) => (
            <div
              key={i}
              className="step-block grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
            >
              <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[11px] font-mono text-[#818cf8]">{step.num}</span>
                  <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                </div>
                <p className="text-[13px] text-zinc-500 leading-relaxed max-w-md">
                  {step.description}
                </p>
              </div>

              <div className={i % 2 === 1 ? "lg:order-1" : ""}>
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0c0f] overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06]">
                    <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                    <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                    <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                    <span className="ml-auto text-[10px] text-zinc-700 font-mono">python</span>
                  </div>
                  <pre className="p-4 text-[12px] font-mono text-zinc-400 overflow-x-auto leading-relaxed">
                    <code>{step.code}</code>
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
