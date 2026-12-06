"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WorkflowCircle01Icon,
  Add01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: any[];
  edges: any[];
  agents: Record<string, any>;
  created_at: string;
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch(api.url("/api/workflows"))
      .then((r) => r.json())
      .then((data) => setWorkflows(data.workflows || []))
      .catch(() => {});
  }, []);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Workflows</h1>
          <p className="text-[13px] text-zinc-600">
            Design and manage agent orchestration pipelines
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors">
          <HugeiconsIcon icon={Add01Icon} size={14} />
          Create Workflow
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {workflows.map((wf) => (
          <div
            key={wf.id}
            onClick={() => router.push(`/dashboard/workflows/${wf.id}`)}
            className="group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 hover:border-white/[0.12] transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#818cf8]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <HugeiconsIcon icon={WorkflowCircle01Icon} size={18} className="text-[#818cf8]" />
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-white group-hover:text-[#818cf8] transition-colors">
                    {wf.name}
                  </h3>
                  <p className="text-[12px] text-zinc-600 mt-0.5">{wf.description}</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400">
                Active
              </span>
            </div>

            <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 mb-4">
              <div className="flex items-center gap-2 overflow-x-auto">
                {wf.nodes.map((node: any, i: number) => (
                  <div key={node.id} className="flex items-center gap-2 shrink-0">
                    <div className="px-2.5 py-1 rounded-md bg-white/[0.04] text-[11px] font-mono text-zinc-400">
                      {node.config?.label || node.id}
                    </div>
                    {i < wf.nodes.length - 1 && (
                      <HugeiconsIcon icon={ArrowRight01Icon} size={12} className="text-zinc-700" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-[11px] text-zinc-600 font-mono">
                <span>{wf.nodes.length} nodes</span>
                <span className="text-zinc-800">·</span>
                <span>{Object.keys(wf.agents).length} agents</span>
                <span className="text-zinc-800">·</span>
                <span>{wf.edges.length} edges</span>
              </div>
              <a
                href={`/dashboard/workflows/${wf.id}`}
                className="text-[11px] font-medium text-[#818cf8] hover:text-[#a5b4fc] transition-colors"
              >
                Open &rarr;
              </a>
            </div>
          </div>
        ))}

        <div className="rounded-xl border border-dashed border-white/[0.08] bg-transparent flex items-center justify-center min-h-[200px] hover:border-white/[0.15] transition-colors cursor-pointer">
          <div className="text-center">
            <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center mx-auto mb-2">
              <HugeiconsIcon icon={Add01Icon} size={18} className="text-zinc-600" />
            </div>
            <p className="text-[12px] text-zinc-600">Create a new workflow</p>
          </div>
        </div>
      </div>
    </div>
  );
}
