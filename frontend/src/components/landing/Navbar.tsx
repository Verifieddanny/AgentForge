"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { HugeiconsIcon } from "@hugeicons/react";
import { Layers01Icon } from "@hugeicons/core-free-icons";

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", delay: 0.1 }
    );

    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#818cf8] flex items-center justify-center">
            <HugeiconsIcon icon={Layers01Icon} size={15} color="white" />
          </div>
          <span className="text-[15px] font-semibold text-white tracking-tight">
            Agent<span className="text-[#818cf8]">Forge</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-7 text-[13px] text-zinc-500">
          <a href="#features" className="hover:text-white transition-colors duration-200">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors duration-200">How it Works</a>
          <a href="#demo" className="hover:text-white transition-colors duration-200">Live Demo</a>
          <a href="https://github.com" className="hover:text-white transition-colors duration-200 flex items-center gap-1">
            GitHub
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M7 17L17 7M17 7H7M17 7v10" /></svg>
          </a>
        </div>

        <div className="flex items-center gap-3">
          <a href="/dashboard" className="text-[13px] text-zinc-400 hover:text-white transition-colors hidden sm:block">
            Login
          </a>
          <a
            href="/dashboard"
            className="px-4 py-2 rounded-lg text-[13px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors duration-200"
          >
            Launch App
          </a>
        </div>
      </div>
    </nav>
  );
}
