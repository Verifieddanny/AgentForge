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
} from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";

const toolMeta: Record<string, { description: string; category: string; icon: any }> = {
  web_search: {
    description: "Search the web for information using configured search API",
    category: "Research",
    icon: Search01Icon,
  },
  http_request: {
    description: "Make HTTP requests to any URL endpoint",
    category: "Integration",
    icon: ApiIcon,
  },
  json_parse: {
    description: "Parse JSON strings into structured data",
    category: "Data",
    icon: Database01Icon,
  },
  text_extract: {
    description: "Extract text segments between markers",
    category: "Data",
    icon: Database01Icon,
  },
  summarize_data: {
    description: "Create summaries of structured data or text",
    category: "Processing",
    icon: SparklesIcon,
  },
  classify_text: {
    description: "Classify text into predefined categories",
    category: "Processing",
    icon: SparklesIcon,
  },
};

export default function ToolsPage() {
  const [tools, setTools] = useState<string[]>([]);

  useEffect(() => {
    fetch(api.url("/api/tools"))
      .then((r) => r.json())
      .then((data) => setTools(data.tools || []))
      .catch(() => {});
  }, []);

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
          };
          return (
            <div
              key={tool}
              className="group rounded-xl border border-white/[0.06] bg-[#0f0f12] p-5 hover:border-white/[0.12] transition-all duration-200"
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
    </div>
  );
}
