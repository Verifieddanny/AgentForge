"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  PlayIcon,
  Tick01Icon,
  Loading03Icon,
  WorkflowCircle01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface WorkflowNode {
  id: string;
  type: string;
  agent_id: string | null;
  config: { label: string };
  position: { x: number; y: number };
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition: string | null;
  label: string;
}

interface Agent {
  id: string;
  name: string;
  role: string;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  agents: Record<string, Agent>;
}

const nodeColors: Record<string, { bg: string; border: string; icon: string }> = {
  trigger: { bg: "bg-amber-500/10", border: "border-amber-500/30", icon: "text-amber-400" },
  agent: { bg: "bg-[#818cf8]/10", border: "border-[#818cf8]/30", icon: "text-[#818cf8]" },
  output: { bg: "bg-emerald-500/10", border: "border-emerald-500/30", icon: "text-emerald-400" },
};

type RunStatus = "idle" | "running" | "completed";

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(true);
  const [runStatus, setRunStatus] = useState<RunStatus>("idle");
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [completedNodes, setCompletedNodes] = useState<Set<string>>(new Set());
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(api.url("/api/workflows"))
      .then((r) => r.json())
      .then((data) => {
        const wf = (data.workflows || []).find(
          (w: Workflow) => w.id === params.id
        );
        setWorkflow(wf || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  const simulateRun = useCallback(() => {
    if (!workflow || runStatus === "running") return;
    setRunStatus("running");
    setCompletedNodes(new Set());

    const ordered = topologicalSort(workflow.nodes, workflow.edges);
    let i = 0;

    const step = () => {
      if (i >= ordered.length) {
        setActiveNode(null);
        setRunStatus("completed");
        return;
      }
      setActiveNode(ordered[i]);
      setTimeout(() => {
        setCompletedNodes((prev) => new Set(Array.from(prev).concat(ordered[i])));
        i++;
        step();
      }, 800 + Math.random() * 600);
    };
    step();
  }, [workflow, runStatus]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <HugeiconsIcon icon={Loading03Icon} size={24} className="text-zinc-600 animate-spin" />
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-zinc-500 text-sm">Workflow not found</p>
        <button
          onClick={() => router.push("/dashboard/workflows")}
          className="text-[#818cf8] text-sm hover:underline"
        >
          Back to Workflows
        </button>
      </div>
    );
  }

  const selectedNode = hoveredNode
    ? workflow.nodes.find((n) => n.id === hoveredNode)
    : null;
  const selectedAgent = selectedNode?.agent_id
    ? workflow.agents[selectedNode.agent_id]
    : null;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard/workflows")}
            className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} className="text-zinc-400" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">{workflow.name}</h1>
            <p className="text-[12px] text-zinc-600 mt-0.5">
              {workflow.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-600 mr-2">
            <span>{workflow.nodes.length} nodes</span>
            <span className="text-zinc-800">·</span>
            <span>{Object.keys(workflow.agents).length} agents</span>
            <span className="text-zinc-800">·</span>
            <span>{workflow.edges.length} edges</span>
          </div>
          <button
            onClick={simulateRun}
            disabled={runStatus === "running"}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-200 ${
              runStatus === "running"
                ? "bg-[#818cf8]/20 text-[#818cf8] cursor-wait"
                : runStatus === "completed"
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                : "bg-[#818cf8] text-white hover:bg-[#6366f1] shadow-lg shadow-[#818cf8]/20"
            }`}
          >
            {runStatus === "running" ? (
              <>
                <HugeiconsIcon icon={Loading03Icon} size={16} className="animate-spin" />
                Running...
              </>
            ) : runStatus === "completed" ? (
              <>
                <HugeiconsIcon icon={Tick01Icon} size={16} />
                Completed — Run Again
              </>
            ) : (
              <>
                <HugeiconsIcon icon={PlayIcon} size={16} />
                Run Pipeline
              </>
            )}
          </button>
        </div>
      </div>

      {/* Pipeline Canvas */}
      <div className="flex-1 relative overflow-hidden" ref={canvasRef}>
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Grid Background */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle, #fff 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Pipeline Flow */}
          <div className="relative flex items-center gap-0 px-12">
            {workflow.nodes.map((node, i) => {
              const colors = nodeColors[node.type] || nodeColors.agent;
              const isActive = activeNode === node.id;
              const isCompleted = completedNodes.has(node.id);
              const isHovered = hoveredNode === node.id;

              return (
                <div key={node.id} className="flex items-center">
                  {/* Node */}
                  <div
                    className="relative group"
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Pulse ring for active node */}
                    {isActive && (
                      <div className="absolute -inset-3 rounded-2xl bg-[#818cf8]/10 animate-pulse" />
                    )}

                    <div
                      className={`relative w-[160px] rounded-xl border p-4 transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "border-[#818cf8]/60 bg-[#818cf8]/10 scale-105 shadow-xl shadow-[#818cf8]/10"
                          : isCompleted
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : isHovered
                          ? `${colors.border} ${colors.bg} scale-[1.02] shadow-lg`
                          : `border-white/[0.06] bg-[#0f0f12] hover:border-white/[0.12]`
                      }`}
                    >
                      {/* Completed checkmark */}
                      {isCompleted && (
                        <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                          <HugeiconsIcon icon={Tick01Icon} size={12} className="text-white" />
                        </div>
                      )}

                      <div className={`w-8 h-8 rounded-lg ${colors.bg} flex items-center justify-center mb-2.5`}>
                        <HugeiconsIcon
                          icon={WorkflowCircle01Icon}
                          size={16}
                          className={isCompleted ? "text-emerald-400" : colors.icon}
                        />
                      </div>
                      <p className="text-[13px] font-semibold text-white leading-tight">
                        {node.config.label}
                      </p>
                      <p className="text-[10px] text-zinc-600 mt-1 font-mono">
                        {node.type === "trigger"
                          ? "Entry Point"
                          : node.type === "output"
                          ? "Exit Point"
                          : node.agent_id || "Agent"}
                      </p>
                    </div>
                  </div>

                  {/* Arrow between nodes */}
                  {i < workflow.nodes.length - 1 && (
                    <div className="flex items-center mx-2">
                      <div
                        className={`h-[2px] w-10 transition-colors duration-500 ${
                          completedNodes.has(node.id)
                            ? "bg-emerald-500/50"
                            : "bg-white/[0.08]"
                        }`}
                      />
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        size={14}
                        className={`-ml-1 transition-colors duration-500 ${
                          completedNodes.has(node.id)
                            ? "text-emerald-500/50"
                            : "text-white/[0.15]"
                        }`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Node Detail Panel */}
        {selectedNode && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[480px] rounded-xl border border-white/[0.08] bg-[#0f0f12]/95 backdrop-blur-xl p-5 shadow-2xl transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-lg ${(nodeColors[selectedNode.type] || nodeColors.agent).bg} flex items-center justify-center shrink-0`}>
                <HugeiconsIcon
                  icon={WorkflowCircle01Icon}
                  size={18}
                  className={(nodeColors[selectedNode.type] || nodeColors.agent).icon}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[14px] font-semibold text-white">
                  {selectedNode.config.label}
                </h3>
                {selectedAgent ? (
                  <>
                    <p className="text-[12px] text-zinc-500 mt-1">
                      {selectedAgent.role}
                    </p>
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#818cf8]/10 text-[#818cf8]">
                        {selectedAgent.id}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-zinc-500">
                        {selectedNode.type}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-[12px] text-zinc-500 mt-1">
                    {selectedNode.type === "trigger"
                      ? "Entry point — receives incoming events"
                      : "Exit point — sends the final result"}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function topologicalSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const adj = new Map<string, string[]>();
  const inDeg = new Map<string, number>();
  for (const n of nodes) {
    adj.set(n.id, []);
    inDeg.set(n.id, 0);
  }
  for (const e of edges) {
    adj.get(e.source)?.push(e.target);
    inDeg.set(e.target, (inDeg.get(e.target) || 0) + 1);
  }
  const queue = nodes.filter((n) => (inDeg.get(n.id) || 0) === 0).map((n) => n.id);
  const result: string[] = [];
  while (queue.length) {
    const cur = queue.shift()!;
    result.push(cur);
    for (const next of adj.get(cur) || []) {
      inDeg.set(next, (inDeg.get(next) || 0) - 1);
      if (inDeg.get(next) === 0) queue.push(next);
    }
  }
  return result;
}
