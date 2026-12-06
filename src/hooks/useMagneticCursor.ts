"use client";

import { useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";

/**
 * useMagneticCursor — magnetic pull for interactive elements.
 *
 * Uses gsap.quickTo so the element smoothly tracks the pointer with
 * springy physics. On hover it applies subtle scaling and a micro-border
 * glow overlay. Fully gated on prefers-reduced-motion.
 */
export function useMagneticCursor({
  strength = 0.45,
  scale = 1.06,
  duration = 0.8,
}: { strength?: number; scale?: number; duration?: number } = {}) {
  const ref = useRef<HTMLDivElement>(null);

  const shouldReduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleMove = useCallback(
    (e: MouseEvent) => {
      if (shouldReduce) return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * strength;
      const dy = (e.clientY - rect.top - rect.height / 2) * strength;
      gsap.to(node, {
        x: dx,
        y: dy,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
    [shouldReduce, strength, duration]
  );

  const handleEnter = useCallback(() => {
    if (shouldReduce) return;
    const node = ref.current;
    if (!node) return;
    node.style.transition = "transform 0.15s ease";
    node.style.transform = `scale(${scale})`;
    node.classList.add("ring-border-glow");
  }, [shouldReduce, scale]);

  const handleLeave = useCallback(() => {
    if (shouldReduce) return;
    const node = ref.current;
    if (!node) return;
    gsap.to(node, { x: 0, y: 0, duration, ease: "power3.out", overwrite: "auto" });
    node.style.transform = `scale(1)`;
    node.classList.remove("ring-border-glow");
  }, [shouldReduce, duration]);

  useEffect(() => {
    if (shouldReduce) return;
    const node = ref.current;
    if (!node) return;
    node.addEventListener("mousemove", handleMove);
    node.addEventListener("mouseenter", handleEnter);
    node.addEventListener("mouseleave", handleLeave);
    return () => {
      node.removeEventListener("mousemove", handleMove);
      node.removeEventListener("mouseenter", handleEnter);
      node.removeEventListener("mouseleave", handleLeave);
    };
  }, [handleMove, handleEnter, handleLeave, shouldReduce]);

  return ref;
}
