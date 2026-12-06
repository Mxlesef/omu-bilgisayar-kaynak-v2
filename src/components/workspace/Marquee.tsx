"use client";

import React, { useRef } from "react";
import { useMarquee } from "@/hooks/useMarquee";

interface MarqueeProps {
  items: string[];
  className?: string;
}

/**
 * Marquee — seamless horizontal metadata scroller.
 * Duplicates content for an infinite loop with mouse-responsive inertia speed.
 */
export function Marquee({ items, className = "" }: MarqueeProps) {
  const { wrapperRef, trackRef } = useMarquee({ speed: 0.8, direction: 1 });

  const doubled = [...items, ...items];

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={trackRef}
        className="flex items-center gap-8 will-change-transform"
      >
        {doubled.map((item, i) => (
          <span
            key={i}
            className="whitespace-nowrap font-mono text-[11px] font-semibold text-metric/70 tracking-tighter"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
