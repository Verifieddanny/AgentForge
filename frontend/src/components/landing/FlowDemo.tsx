"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Mail01Icon,
  Tag01Icon,
  Search01Icon,
  SparklesIcon,
  CheckmarkCircle01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(ScrollTrigger);

interface NodeData {
  id: string;
  label: string;
  icon: any;
  x: number;
  y: number;
}

const initialNodes: NodeData[] = [
  { id: "trigger", label: "Incoming", icon: Mail01Icon, x: 60, y: 160 },
  { id: "intake", label: "Classify", icon: Tag01Icon, x: 240, y: 160 },
  { id: "research", label: "Research", icon: Search01Icon, x: 420, y: 100 },
  { id: "resolve", label: "Resolve", icon: SparklesIcon, x: 600, y: 160 },
  { id: "qa", label: "QA Check", icon: CheckmarkCircle01Icon, x: 780, y: 160 },
  { id: "output", label: "Respond", icon: SentIcon, x: 960, y: 160 },
];

const edges = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
];

export default function FlowDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState(initialNodes);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".flow-node-g",
        { scale: 0, opacity: 0, transformOrigin: "center" },
        {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.1,
          ease: "back.out(1.7)",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%" },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // Animate nodes sequentially to show execution
  useEffect(() => {
    const interval = setInterval(() => {
      const order = ["trigger", "intake", "research", "resolve", "qa", "output"];
      let i = 0;
      const step = () => {
        if (i >= order.length) { setActiveNode(null); return; }
        setActiveNode(order[i]);
        i++;
        setTimeout(step, 600);
      };
      step();
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent, nodeId: string) => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const node = nodes.find(n => n.id === nodeId)!;
    setDragOffset({ x: svgP.x - node.x, y: svgP.y - node.y });
    setDragging(nodeId);
  }, [nodes]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging || !svgRef.current) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    setNodes(prev => prev.map(n =>
      n.id === dragging ? { ...n, x: svgP.x - dragOffset.x, y: svgP.y - dragOffset.y } : n
    ));
  }, [dragging, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  return (
    <section id="demo" ref={containerRef} className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 reveal">
          <p className="text-[12px] text-[#818cf8] font-mono mb-3 tracking-wider uppercase">
            Live Pipeline
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Watch agents collaborate in real time.
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Drag the nodes. Watch the execution pulse. This is what autonomous orchestration looks like.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0f0f12] overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/[0.06]">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="text-[11px] text-zinc-600 font-mono ml-2">
              agentforge / workflows / support-pipeline
            </span>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-emerald-400 font-medium">Live</span>
            </div>
          </div>

          {/* Canvas */}
          <div className="relative dot-grid overflow-x-auto cursor-default">
            <svg
              ref={svgRef}
              viewBox="0 0 1060 300"
              className="w-full min-w-[700px] h-auto"
              fill="none"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Edges */}
              {edges.map(([fi, ti], i) => {
                const from = nodes[fi];
                const to = nodes[ti];
                const fromX = from.x + 40;
                const toX = to.x;
                const mx = (fromX + toX) / 2;
                const isActive = activeNode === to.id || activeNode === from.id;

                return (
                  <g key={i}>
                    <path
                      d={`M${fromX} ${from.y + 25} C${mx} ${from.y + 25}, ${mx} ${to.y + 25}, ${toX} ${to.y + 25}`}
                      stroke={isActive ? "#818cf8" : "rgba(255,255,255,0.06)"}
                      strokeWidth="1.5"
                      fill="none"
                      className="transition-colors duration-300"
                    />
                    {isActive && (
                      <path
                        d={`M${fromX} ${from.y + 25} C${mx} ${from.y + 25}, ${mx} ${to.y + 25}, ${toX} ${to.y + 25}`}
                        stroke="#818cf8"
                        strokeWidth="1.5"
                        fill="none"
                        className="flow-path"
                      />
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const isActive = activeNode === node.id;
                return (
                  <g
                    key={node.id}
                    className="flow-node-g"
                    style={{ cursor: dragging === node.id ? "grabbing" : "grab" }}
                    onMouseDown={(e) => handleMouseDown(e, node.id)}
                  >
                    {/* Active glow */}
                    {isActive && (
                      <rect
                        x={node.x - 6}
                        y={node.y - 1}
                        width={52}
                        height={52}
                        rx="14"
                        fill="none"
                        stroke="#818cf8"
                        strokeWidth="1"
                        opacity="0.4"
                      >
                        <animate attributeName="opacity" values="0.4;0;0.4" dur="1.5s" repeatCount="indefinite" />
                      </rect>
                    )}

                    {/* Node body */}
                    <rect
                      x={node.x}
                      y={node.y + 2}
                      width={40}
                      height={46}
                      rx="10"
                      fill={isActive ? "rgba(129,140,248,0.12)" : "#16161a"}
                      stroke={isActive ? "#818cf8" : "rgba(255,255,255,0.08)"}
                      strokeWidth="1"
                    />

                    {/* Icon placeholder - small circle */}
                    <circle
                      cx={node.x + 20}
                      cy={node.y + 20}
                      r="6"
                      fill={isActive ? "#818cf8" : "#3f3f46"}
                      className="transition-colors duration-300"
                    />

                    {/* Label */}
                    <text
                      x={node.x + 20}
                      y={node.y + 40}
                      textAnchor="middle"
                      fill={isActive ? "#e4e4e7" : "#71717a"}
                      fontSize="9"
                      fontFamily="Inter, sans-serif"
                      fontWeight="500"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Trace log */}
          <div className="border-t border-white/[0.06] p-4">
            <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-wider mb-2">Execution Trace</p>
            <div className="font-mono text-[11px] space-y-1">
              <p className="text-zinc-500"><span className="text-amber-400 mr-2">▸</span><span className="text-zinc-300">trigger</span> → Ticket #4821 received from support@acme.co</p>
              <p className="text-zinc-500"><span className="text-[#818cf8] mr-2">▸</span><span className="text-zinc-300">intake</span> → Classified: billing / urgency: high</p>
              <p className="text-zinc-500"><span className="text-cyan-400 mr-2">▸</span><span className="text-zinc-300">research</span> → Found 3 similar resolutions (confidence: 0.94)</p>
              <p className="text-zinc-500"><span className="text-violet-400 mr-2">▸</span><span className="text-zinc-300">resolve</span> → Resolution drafted: invoice credit + prorated adjustment</p>
              <p className="text-zinc-500"><span className="text-emerald-400 mr-2">▸</span><span className="text-zinc-300">qa</span> → Quality score: 9.2/10 — Approved ✓</p>
              <p className="text-zinc-500"><span className="text-rose-400 mr-2">▸</span><span className="text-zinc-300">output</span> → Response sent in 4.2s total</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
