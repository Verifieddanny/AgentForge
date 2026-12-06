"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Robot01Icon,
  Add01Icon,
  AiBrain01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  tools: any[];
  max_iterations: number;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);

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
            className="group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 hover:border-white/[0.12] transition-all duration-200"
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
    </div>
  );
}
