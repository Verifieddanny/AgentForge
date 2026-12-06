"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const mockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.3 });

    tl.fromTo(tagRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" })
      .fromTo(h1Ref.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power4.out" }, "-=0.3")
      .fromTo(descRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, "-=0.4")
      .fromTo(ctaRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, "-=0.3")
      .fromTo(mockupRef.current, { y: 60, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1, ease: "power3.out" }, "-=0.3");
  }, []);

  return (
    <section ref={sectionRef} className="relative pt-32 pb-8 px-6">
      <div className="max-w-6xl mx-auto text-center">
        {/* Tag */}
        <div ref={tagRef} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.03] text-[12px] text-zinc-400 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8]" />
          v1.0 — multi-agent orchestration platform
        </div>

        {/* Headline */}
        <h1 ref={h1Ref} className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-tight leading-[1.05] text-white mb-6">
          Orchestrate autonomous<br />
          <span className="text-[#818cf8]">AI agents</span> at scale.
        </h1>

        {/* Description */}
        <p ref={descRef} className="text-base text-zinc-500 max-w-lg mx-auto mb-8 leading-relaxed">
          AgentForge sits between your prompts and production — wiring agents into
          fault-tolerant DAG pipelines with real-time traces and zero glue code.
        </p>

        {/* CTA */}
        <div ref={ctaRef} className="flex items-center justify-center gap-3 mb-4">
          <a
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors duration-200"
          >
            Launch Dashboard
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium text-zinc-400 border border-white/[0.08] hover:border-white/[0.15] hover:text-white transition-all duration-200"
          >
            How it works
          </a>
        </div>

        {/* Install line */}
        <p className="text-[12px] text-zinc-600 font-mono mb-12">
          pip install agentforge · define agents · deploy in minutes
        </p>

        {/* Dashboard mockup */}
        <div ref={mockupRef} className="relative max-w-5xl mx-auto">
          <div className="absolute inset-0 bg-[#818cf8]/5 rounded-2xl blur-[60px] -z-10" />
          <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f12] overflow-hidden shadow-2xl shadow-black/40">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-[#0c0c0f]">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 ml-3">
                <div className="max-w-xs mx-auto px-3 py-1 rounded-md bg-white/[0.04] text-[11px] text-zinc-500 font-mono text-center">
                  app.agentforge.dev/dashboard
                </div>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="flex min-h-[400px]">
              {/* Sidebar */}
              <div className="w-48 border-r border-white/[0.06] p-3 hidden sm:block">
                <div className="flex items-center gap-2 mb-6 px-2">
                  <div className="w-5 h-5 rounded bg-[#818cf8] flex items-center justify-center">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /></svg>
                  </div>
                  <span className="text-[11px] font-semibold text-zinc-300">AgentForge</span>
                </div>
                {["Overview", "Workflows", "Agents", "Traces", "Tools"].map((item, i) => (
                  <div key={item} className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] mb-0.5 ${i === 0 ? "bg-white/[0.06] text-white" : "text-zinc-500"}`}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: i === 0 ? "#818cf8" : "#3f3f46" }} />
                    {item}
                  </div>
                ))}
              </div>

              {/* Main */}
              <div className="flex-1 p-5">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-[13px] font-semibold text-white">Dashboard</p>
                    <p className="text-[10px] text-zinc-600">Autonomous agent workflows</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] text-emerald-400">Live</span>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-4 gap-2 mb-5">
                  {[
                    { label: "Active Workflows", val: "3", color: "#818cf8" },
                    { label: "Total Runs", val: "147", color: "#22d3ee" },
                    { label: "Agents", val: "12", color: "#a78bfa" },
                    { label: "Avg Latency", val: "480ms", color: "#34d399" },
                  ].map((s, i) => (
                    <div key={i} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
                      <p className="text-[9px] text-zinc-600 mb-1">{s.label}</p>
                      <p className="text-[16px] font-bold" style={{ color: s.color }}>{s.val}</p>
                    </div>
                  ))}
                </div>

                {/* Workflow row */}
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.04]">
                    <span className="text-[11px] font-medium text-zinc-300">Workflows</span>
                    <span className="text-[10px] text-[#818cf8]">+ New</span>
                  </div>
                  {[
                    { name: "Support Resolution", agents: 4, status: "running" },
                    { name: "Content Pipeline", agents: 3, status: "idle" },
                    { name: "Code Review Agent", agents: 2, status: "idle" },
                  ].map((wf, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 border-b border-white/[0.03] last:border-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${wf.status === "running" ? "bg-emerald-400" : "bg-zinc-600"}`} />
                        <span className="text-[11px] text-zinc-300">{wf.name}</span>
                      </div>
                      <span className="text-[10px] text-zinc-600">{wf.agents} agents</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
