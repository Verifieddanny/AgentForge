import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentForge — Autonomous Multi-Agent Orchestration",
  description:
    "Architect, deploy, and scale next-generation AI agent workflows with visual orchestration, real-time traces, and production-grade fault tolerance.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
