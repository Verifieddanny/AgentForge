"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const metrics = [
  { value: 500, suffix: "ms", label: "Avg Response Time" },
  { value: 99.9, suffix: "%", label: "Uptime SLA" },
  { value: 50, suffix: "K+", label: "Tasks Processed" },
  { value: 5, suffix: "x", label: "Faster Than Manual" },
];

function AnimatedCounter({ target, suffix, triggered }: { target: number; suffix: string; triggered: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!triggered) return;
    const duration = 2000;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Number((target * eased).toFixed(target % 1 !== 0 ? 1 : 0)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [triggered, target]);

  return (
    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
      {value}<span className="text-[#818cf8]">{suffix}</span>
    </span>
  );
}

export default function MetricsBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    ScrollTrigger.create({
      trigger: barRef.current,
      start: "top 85%",
      onEnter: () => setTriggered(true),
      once: true,
    });
  }, []);

  return (
    <section ref={barRef} className="py-12 px-6">
      <div className="max-w-5xl mx-auto rounded-xl border border-white/[0.06] bg-[#0f0f12] p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {metrics.map((m, i) => (
            <div key={i}>
              <AnimatedCounter target={m.value} suffix={m.suffix} triggered={triggered} />
              <p className="text-[11px] text-zinc-600 mt-1.5 font-medium">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
