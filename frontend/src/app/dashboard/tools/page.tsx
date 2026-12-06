"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Wrench01Icon,
  Add01Icon,
  Search01Icon,
  ApiIcon,
  Database01Icon,
  SparklesIcon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

const toolMeta: Record<string, { description: string; category: string; icon: any; usage: string; params: string[] }> = {
  web_search: {
    description: "Search the web for information using configured search API",
    category: "Research",
    icon: Search01Icon,
    usage: "Agents invoke this tool to search external knowledge bases, documentation, and the web for relevant information during task execution.",
    params: ["query: string", "max_results: number", "search_type: web | docs"],
  },
  http_request: {
    description: "Make HTTP requests to any URL endpoint",
    category: "Integration",
    icon: ApiIcon,
    usage: "Enables agents to interact with external APIs and services. Supports GET, POST, PUT, DELETE methods with custom headers and body.",
    params: ["url: string", "method: GET | POST | PUT | DELETE", "headers: object", "body: any"],
  },
  json_parse: {
    description: "Parse JSON strings into structured data",
    category: "Data",
    icon: Database01Icon,
    usage: "Converts raw JSON strings into structured objects that agents can query and manipulate during their reasoning process.",
    params: ["input: string", "schema: object (optional)"],
  },
  text_extract: {
    description: "Extract text segments between markers",
    category: "Data",
    icon: Database01Icon,
    usage: "Extracts specific text segments from larger documents using start and end markers or regex patterns.",
    params: ["text: string", "start_marker: string", "end_marker: string"],
  },
  summarize_data: {
    description: "Create summaries of structured data or text",
    category: "Processing",
    icon: SparklesIcon,
    usage: "Generates concise summaries of data, documents, or conversation history to keep agent context windows efficient.",
    params: ["input: string | object", "max_length: number", "format: bullet | paragraph"],
  },
  classify_text: {
    description: "Classify text into predefined categories",
    category: "Processing",
    icon: SparklesIcon,
    usage: "Categorizes text inputs into predefined labels with confidence scores. Used by intake agents for ticket routing and prioritization.",
    params: ["text: string", "categories: string[]", "multi_label: boolean"],
  },
};

export default function ToolsPage() {
  const [tools, setTools] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    fetch(api.url("/api/tools"))
      .then((r) => r.json())
      .then((data) => setTools(data.tools || []))
      .catch(() => {});
  }, []);

  const selectedMeta = selected ? toolMeta[selected] : null;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Tool Registry</h1>
          <p className="text-[13px] text-zinc-600">
            Available tools that agents can use during execution
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors">
          <HugeiconsIcon icon={Add01Icon} size={14} />
          Register Tool
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((tool) => {
          const meta = toolMeta[tool] || {
            description: "Custom tool",
            category: "Custom",
            icon: Wrench01Icon,
            usage: "",
            params: [],
          };
          return (
            <div
              key={tool}
              onClick={() => setSelected(tool)}
              className="group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 hover:border-white/[0.12] transition-all duration-200 cursor-pointer hover:scale-[1.01]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center group-hover:bg-[#818cf8]/10 transition-colors">
                  <HugeiconsIcon
                    icon={meta.icon}
                    size={16}
                    className="text-zinc-500 group-hover:text-[#818cf8] transition-colors"
                  />
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-white font-mono">{tool}</h3>
                  <span className="text-[10px] text-zinc-700">{meta.category}</span>
                </div>
              </div>
              <p className="text-[12px] text-zinc-600 leading-relaxed">
                {meta.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {selected && selectedMeta && (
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
                  <HugeiconsIcon icon={selectedMeta.icon} size={20} className="text-[#818cf8]" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-white font-mono">{selected}</h2>
                  <span className="text-[10px] text-zinc-600">{selectedMeta.category}</span>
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
                <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">Description</p>
                <p className="text-[13px] text-zinc-300 leading-relaxed">{selectedMeta.description}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">Usage</p>
                <p className="text-[12px] text-zinc-500 leading-relaxed">{selectedMeta.usage}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">Parameters</p>
                <div className="rounded-lg bg-[#0c0c0f] border border-white/[0.04] p-3 space-y-1.5">
                  {selectedMeta.params.map((param) => (
                    <div key={param} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8]/40" />
                      <code className="text-[11px] text-zinc-400 font-mono">{param}</code>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-400">
                  Registered
                </span>
                <span className="text-[10px] text-zinc-700">
                  {selectedMeta.params.length} parameters
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
