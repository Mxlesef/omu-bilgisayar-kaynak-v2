"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useLenis — buttery smooth scroll synced with GSAP ScrollTrigger.
 * Respects prefers-reduced-motion (falls back to native scroll) and
 * preserves mobile touch scrolling (Lenis handles touch natively).
 */
export function useLenis(ref: React.RefObject<unknown> | null) {
  useEffect(() => {
    const shouldReduce = typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (shouldReduce) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // custom bezier-ish
      touchMultiplier: 2,
      infinite: false,
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time: number) => {
      lenis.raf(time * 1000);
    });

    if (ref && ref.current) {
      // attach scroll to a specific scroll container if provided
    }

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time: number) => {
        lenis.raf(time * 1000);
      });
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [ref]);
}
