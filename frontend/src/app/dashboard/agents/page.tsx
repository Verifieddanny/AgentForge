"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Robot01Icon,
  Add01Icon,
  Cancel01Icon,
  AiBrain01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface Agent {
  id: string;
  name: string;
  role: string;
  system_prompt: string;
  model: string;
  tools: any[];
  max_iterations: number;
  temperature: number;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selected, setSelected] = useState<Agent | null>(null);

  useEffect(() => {
    fetch(api.url("/api/agents"))
      .then((r) => r.json())
      .then((data) => setAgents(data.agents || []))
      .catch(() => {});
  }, []);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Agents</h1>
          <p className="text-[13px] text-zinc-600">
            Configure and manage autonomous AI agents
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors">
          <HugeiconsIcon icon={Add01Icon} size={14} />
          Create Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agents.map((agent) => (
          <div
            key={agent.id}
            onClick={() => setSelected(agent)}
            className="group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 hover:border-white/[0.12] transition-all duration-200 cursor-pointer hover:scale-[1.01]"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#818cf8]/10 flex items-center justify-center shrink-0">
                <HugeiconsIcon icon={Robot01Icon} size={20} className="text-[#818cf8]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[14px] font-semibold text-white group-hover:text-[#818cf8] transition-colors">
                  {agent.name}
                </h3>
                <p className="text-[12px] text-zinc-600 mt-0.5">{agent.role}</p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-zinc-500 border border-white/[0.04]">
                    {agent.model}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-zinc-500 border border-white/[0.04]">
                    {agent.max_iterations} max iters
                  </span>
                  {agent.tools.length > 0 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-zinc-500 border border-white/[0.04]">
                      {agent.tools.length} tools
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg mx-4 rounded-2xl border border-white/[0.08] bg-[#0f0f12] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#818cf8]/10 flex items-center justify-center">
                  <HugeiconsIcon icon={Robot01Icon} size={20} className="text-[#818cf8]" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-white">{selected.name}</h2>
                  <p className="text-[11px] text-zinc-600 font-mono">{selected.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} className="text-zinc-400" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">Role</p>
                <p className="text-[13px] text-zinc-300 leading-relaxed">{selected.role}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">System Prompt</p>
                <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 max-h-[120px] overflow-y-auto">
                  <p className="text-[11px] text-zinc-500 font-mono leading-relaxed whitespace-pre-wrap">
                    {selected.system_prompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 text-center">
                  <p className="text-[10px] text-zinc-600 mb-1">Model</p>
                  <p className="text-[11px] text-[#818cf8] font-mono font-semibold">
                    {selected.model.split("-").slice(0, 2).join("-")}
                  </p>
                </div>
                <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 text-center">
                  <p className="text-[10px] text-zinc-600 mb-1">Temperature</p>
                  <p className="text-[11px] text-emerald-400 font-mono font-semibold">{selected.temperature}</p>
                </div>
                <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 text-center">
                  <p className="text-[10px] text-zinc-600 mb-1">Max Iterations</p>
                  <p className="text-[11px] text-amber-400 font-mono font-semibold">{selected.max_iterations}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-400">
                  Active
                </span>
                <span className="text-[10px] text-zinc-700">
                  {selected.tools.length} tools assigned
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
