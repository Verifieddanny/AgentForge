"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WorkflowCircle01Icon,
  Rocket01Icon,
  Robot01Icon,
  Clock01Icon,
  Add01Icon,
  EyeIcon,
  PlayIcon,
  Activity01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface WorkflowSummary {
  id: string;
  name: string;
  description: string;
  nodes: any[];
  agents: Record<string, any>;
}

const statCards = [
  {
    label: "Active Workflows",
    value: "1",
    trend: "+1 this week",
    icon: WorkflowCircle01Icon,
  },
  {
    label: "Total Runs",
    value: "0",
    trend: "Start your first run",
    icon: Rocket01Icon,
  },
  {
    label: "Agents Configured",
    value: "4",
    trend: "Support pipeline",
    icon: Robot01Icon,
  },
  {
    label: "Avg Latency",
    value: "—",
    trend: "No data yet",
    icon: Clock01Icon,
  },
];

export default function DashboardOverview() {
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(api.url("/api/workflows"))
      .then((r) => r.json())
      .then((data) => {
        setWorkflows(data.workflows || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-[13px] text-zinc-600">
          Monitor and manage your autonomous agent workflows
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className="rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 group hover:border-white/[0.1] transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] text-zinc-600 font-medium uppercase tracking-wider">
                {stat.label}
              </p>
              <div className="w-8 h-8 rounded-lg bg-white/[0.03] flex items-center justify-center group-hover:bg-[#818cf8]/10 transition-colors">
                <HugeiconsIcon
                  icon={stat.icon}
                  size={16}
                  className="text-zinc-600 group-hover:text-[#818cf8] transition-colors"
                />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-[11px] text-zinc-700 mt-1">{stat.trend}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-white/[0.06] bg-[#0f0f12] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h2 className="text-[14px] font-semibold text-white">Workflows</h2>
          <a
            href="/dashboard/workflows"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors"
          >
            <HugeiconsIcon icon={Add01Icon} size={12} />
            New Workflow
          </a>
        </div>

        {loading ? (
          <div className="p-12 text-center text-zinc-600 text-[13px]">
            Loading workflows...
          </div>
        ) : workflows.length === 0 ? (
          <div className="p-12 text-center text-zinc-600 text-[13px]">
            No workflows yet. Create your first one to get started.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {workflows.map((wf) => (
              <div
                key={wf.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#818cf8]/10 flex items-center justify-center">
                    <HugeiconsIcon icon={WorkflowCircle01Icon} size={16} className="text-[#818cf8]" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium text-white">{wf.name}</h3>
                    <p className="text-[11px] text-zinc-600 mt-0.5">{wf.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-zinc-600 font-mono">
                    {wf.nodes.length} nodes · {Object.keys(wf.agents).length} agents
                  </span>
                  <a
                    href={`/dashboard/workflows/${wf.id}`}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-zinc-400 border border-white/[0.08] hover:border-white/[0.15] hover:text-white transition-all"
                  >
                    <HugeiconsIcon icon={EyeIcon} size={12} />
                    View
                  </a>
                  <button
                    onClick={async () => {
                      await fetch(api.url(`/api/workflows/${wf.id}/run`), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          input_data: {
                            ticket: {
                              id: "TICKET-" + Math.floor(Math.random() * 9999),
                              from: "customer@example.com",
                              subject: "Billing issue — double charged last month",
                              body: "I was charged twice for my subscription this month. Order #ORD-29381. Please help.",
                            },
                          },
                        }),
                      });
                      alert("Workflow run started! Check the Traces page.");
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/10 transition-all"
                  >
                    <HugeiconsIcon icon={PlayIcon} size={12} />
                    Run
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5">
        <div className="flex items-center gap-2 mb-4">
          <HugeiconsIcon icon={Activity01Icon} size={16} className="text-zinc-500" />
          <h2 className="text-[14px] font-semibold text-white">Recent Activity</h2>
        </div>
        <div className="text-[13px] text-zinc-600 text-center py-8">
          No recent activity. Run a workflow to see execution traces here.
        </div>
      </div>
    </div>
  );
}
