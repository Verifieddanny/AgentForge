"use client";

import { useEffect, useState, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  Delete01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

interface TraceEvent {
  id: string;
  workflow_run_id: string;
  node_id: string;
  event_type: string;
  data: Record<string, any>;
  timestamp: string;
}

const eventColors: Record<string, string> = {
  workflow_started: "text-amber-400",
  node_started: "text-[#818cf8]",
  agent_executed: "text-cyan-400",
  agent_retry: "text-amber-400",
  node_completed: "text-emerald-400",
  node_failed: "text-red-400",
  workflow_completed: "text-emerald-400",
};

const eventIcons: Record<string, string> = {
  workflow_started: "▶",
  node_started: "◆",
  agent_executed: "⚡",
  agent_retry: "↻",
  node_completed: "✓",
  node_failed: "✗",
  workflow_completed: "■",
};

export default function TracesPage() {
  const [events, setEvents] = useState<TraceEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ws: WebSocket;

    function connect() {
      ws = new WebSocket(api.wsUrl("/ws/traces"));
      ws.onopen = () => setConnected(true);
      ws.onclose = () => {
        setConnected(false);
        setTimeout(connect, 3000);
      };
      ws.onmessage = (msg) => {
        const event = JSON.parse(msg.data) as TraceEvent;
        setEvents((prev) => [...prev.slice(-200), event]);
      };
    }

    connect();
    return () => ws?.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events]);

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Execution Traces</h1>
          <p className="text-[13px] text-zinc-600">Real-time agent execution monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/[0.06] text-[11px]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                connected ? "bg-emerald-400 animate-pulse" : "bg-red-400"
              }`}
            />
            <span className={connected ? "text-emerald-400" : "text-red-400"}>
              {connected ? "Connected" : "Disconnected"}
            </span>
          </div>
          <button
            onClick={() => setEvents([])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border border-white/[0.06] text-zinc-500 hover:text-white hover:border-white/[0.12] transition-all"
          >
            <HugeiconsIcon icon={Delete01Icon} size={12} />
            Clear
          </button>
        </div>
      </div>

      <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#0f0f12] overflow-hidden flex flex-col">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06]">
          <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
          <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
          <span className="w-2 h-2 rounded-full bg-[#28c840]" />
          <span className="ml-3 text-[10px] text-zinc-700 font-mono">trace://live-stream</span>
          <span className="ml-auto text-[10px] text-zinc-700 font-mono">{events.length} events</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] space-y-0.5">
          {events.length === 0 ? (
            <div className="text-center text-zinc-700 py-20">
              <HugeiconsIcon icon={Activity01Icon} size={24} className="mx-auto mb-3 text-zinc-700" />
              <p className="mb-1 text-zinc-500">Waiting for trace events...</p>
              <p className="text-zinc-700">Run a workflow to see execution traces here in real-time.</p>
            </div>
          ) : (
            events.map((event) => (
              <div
                key={event.id}
                className="flex gap-3 py-1 px-2 hover:bg-white/[0.02] rounded"
              >
                <span className="text-zinc-700 shrink-0 w-[72px]">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
                <span className={`shrink-0 w-4 ${eventColors[event.event_type] || "text-zinc-600"}`}>
                  {eventIcons[event.event_type] || "·"}
                </span>
                <span className="text-zinc-400 shrink-0 w-28 truncate">{event.node_id}</span>
                <span className="text-zinc-600 shrink-0 w-36">{event.event_type}</span>
                <span className="text-zinc-700 truncate">
                  {JSON.stringify(event.data)}
                </span>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}
