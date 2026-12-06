"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardCircleIcon,
  WorkflowCircle01Icon,
  Robot01Icon,
  Activity01Icon,
  Wrench01Icon,
  Layers01Icon,
  ChevronRightIcon,
  ChevronLeftIcon,
  HealthIcon,
} from "@hugeicons/core-free-icons";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { label: "Overview", href: "/dashboard", icon: DashboardCircleIcon },
  { label: "Workflows", href: "/dashboard/workflows", icon: WorkflowCircle01Icon },
  { label: "Agents", href: "/dashboard/agents", icon: Robot01Icon },
  { label: "Traces", href: "/dashboard/traces", icon: Activity01Icon },
  { label: "Tools", href: "/dashboard/tools", icon: Wrench01Icon },
];

export default function DashboardSidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`flex flex-col border-r border-white/[0.06] bg-[#0f0f12] transition-all duration-300 ${
        collapsed ? "w-16" : "w-56"
      }`}
    >
      <div className="flex items-center gap-2 p-4 border-b border-white/[0.06]">
        <div className="w-7 h-7 rounded-md bg-[#818cf8] flex items-center justify-center shrink-0">
          <HugeiconsIcon icon={Layers01Icon} size={14} color="white" />
        </div>
        {!collapsed && (
          <span className="text-[13px] font-semibold text-white">AgentForge</span>
        )}

        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded hover:bg-white/[0.06] text-zinc-600 hover:text-white transition-colors"
        >
          <HugeiconsIcon
            icon={collapsed ? ChevronRightIcon : ChevronLeftIcon}
            size={14}
          />
        </button>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? "bg-[#818cf8]/10 text-[#818cf8]"
                  : "text-zinc-500 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span className="shrink-0">
                <HugeiconsIcon icon={item.icon} size={18} />
              </span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-white/[0.06]">
          <div className="rounded-lg border border-white/[0.06] bg-[#0c0c0f] p-3">
            <div className="flex items-center gap-2 mb-1">
              <HugeiconsIcon icon={HealthIcon} size={12} className="text-emerald-400" />
              <span className="text-[11px] font-medium text-emerald-400">System Healthy</span>
            </div>
            <p className="text-[10px] text-zinc-600">All agents operational</p>
          </div>
        </div>
      )}
    </aside>
  );
}
