"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Layers01Icon, Github01Icon, BookOpen01Icon, ApiIcon } from "@hugeicons/core-free-icons";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#818cf8] flex items-center justify-center">
            <HugeiconsIcon icon={Layers01Icon} size={11} color="white" />
          </div>
          <span className="text-[13px] font-medium text-zinc-500">AgentForge</span>
        </div>

        <p className="text-[11px] text-zinc-700">
          Built for the Zyrelyx Global AI Hackathon 2026
        </p>

        <div className="flex items-center gap-5 text-[12px] text-zinc-600">
          <a href="https://github.com" className="hover:text-white transition-colors flex items-center gap-1.5">
            <HugeiconsIcon icon={Github01Icon} size={13} />
            GitHub
          </a>
          <a href="#" className="hover:text-white transition-colors flex items-center gap-1.5">
            <HugeiconsIcon icon={BookOpen01Icon} size={13} />
            Docs
          </a>
          <a href="#" className="hover:text-white transition-colors flex items-center gap-1.5">
            <HugeiconsIcon icon={ApiIcon} size={13} />
            API
          </a>
        </div>
      </div>
    </footer>
  );
}
