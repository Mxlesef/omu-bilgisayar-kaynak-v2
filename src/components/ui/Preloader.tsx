"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";

const FRAMES = [
  "[01] BOOTING OMÜ BİLGİSAYAR KAYNAK...",
  "[02] MOUNTING ARCHIVE GRID...",
  "[03] CALIBRATING HAIRLINE BORDERS...",
  "[04] LOADING DERS VERILERİ...",
  "[05] SYNCING NOT PAYLAŞIM KATMANI...",
  "[06] CANLI ARŞİV HAZIR.",
];

export function Preloader() {
  const [done, setDone] = useState(false);
  const [frame, setFrame] = useState(0);
  const shouldReduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (shouldReduce) {
      const raf = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(raf);
    }

    const tl = gsap.timeline();

    FRAMES.forEach((text, i) => {
      tl.to({}, {
        duration: 0.18,
        onStart: () => setFrame(i),
      });
    });

    tl.to({}, { duration: 0.6 })
      .to(".preloader__split", {
        duration: 0.7,
        clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
        ease: "power4.out",
        stagger: { amount: 0.15, from: "start" },
      })
      .to(".preloader__split--right", {
        duration: 0.7,
        clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)",
        ease: "power4.out",
      }, "-=0.55")
      .to({}, { duration: 0.3, onStart: () => setDone(true) });

    return () => {
      tl.kill();
    };
  }, [shouldReduce]);

  if (done) return null;

  return (
    <div className="preloader">
      <div className="preloader__split" />
      <div className="preloader__split preloader__split--right" />
      <div className="relative z-10 font-mono text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
        <span className="text-accent">{FRAMES[frame]}</span>
        <span className="ml-2 animate-pulse text-accent/60">_</span>
      </div>
    </div>
  );
}
