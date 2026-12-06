"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function CTASection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-inner",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="cta-inner rounded-xl border border-white/[0.08] bg-[#0f0f12] p-10 sm:p-14 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to ship autonomous agents?
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto mb-8">
            Stop building fragile single-agent scripts. Start orchestrating
            production-grade multi-agent systems.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-[13px] font-medium bg-[#818cf8] text-white hover:bg-[#6366f1] transition-colors duration-200"
            >
              Start Building
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
            <a
              href="https://github.com"
              className="px-6 py-3 rounded-lg text-[13px] font-medium text-zinc-400 border border-white/[0.08] hover:border-white/[0.15] hover:text-white transition-all duration-200"
            >
              View on GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
