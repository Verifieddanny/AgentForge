"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WorkflowCircle01Icon,
  AiBrain01Icon,
  Activity01Icon,
  Shield01Icon,
  Wrench01Icon,
  Database01Icon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    num: "01",
    title: "Visual Workflow Builder",
    description: "Design agent pipelines with a drag-and-drop canvas. Connect agents, set conditions, define parallel paths.",
    icon: WorkflowCircle01Icon,
  },
  {
    num: "02",
    title: "Autonomous Execution",
    description: "Agents run independently with their own tools and decision-making. They collaborate through structured handoffs.",
    icon: AiBrain01Icon,
  },
  {
    num: "03",
    title: "Real-time Traces",
    description: "Full observability into every agent decision, tool call, and state transition. Streamed via WebSocket.",
    icon: Activity01Icon,
  },
  {
    num: "04",
    title: "Fault Tolerance",
    description: "Automatic retries with exponential backoff, circuit breakers, and graceful degradation built in.",
    icon: Shield01Icon,
  },
  {
    num: "05",
    title: "Tool Registry",
    description: "Plug-and-play tool system. Web search, HTTP requests, code execution — or register your own.",
    icon: Wrench01Icon,
  },
  {
    num: "06",
    title: "State & Memory",
    description: "Persistent agent memory across workflow runs. Agents share context through structured state management.",
    icon: Database01Icon,
  },
];

export default function FeaturesGrid() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".feature-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: gridRef.current, start: "top 80%" },
        }
      );
    }, gridRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="features" ref={gridRef} className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-[12px] text-[#818cf8] font-mono mb-3 tracking-wider uppercase">
            03 / arsenal
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Everything you need to ship<br />autonomous agents.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div
              key={feature.num}
              className="feature-card group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-6 hover:border-white/[0.12] transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center group-hover:bg-[#818cf8]/10 transition-colors duration-300">
                  <HugeiconsIcon icon={feature.icon} size={20} className="text-zinc-500 group-hover:text-[#818cf8] transition-colors duration-300" />
                </div>
                <span className="text-[11px] text-zinc-700 font-mono">{feature.num}</span>
              </div>

              <h3 className="text-[15px] font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-[13px] text-zinc-500 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
