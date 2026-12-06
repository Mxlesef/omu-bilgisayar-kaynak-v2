"use client";

import { useRef, useEffect, useCallback } from "react";

/**
 * useTiltCard — 3D specular card tilt.
 *
 * Maps cursor coordinates over the card to rotateX/rotateY and drives a
 * CSS variable (--mx / --my) that positions an internal radial-gradient
 * specular glare overlay — a raw-steel / off-white metallic sheen that
 * sweeps across the card as the pointer moves.
 *
 * Fully gated on prefers-reduced-motion.
 */
export function useTiltCard({
  maxTilt = 6,
  perspective = 1000,
  scale = 1.01,
}: { maxTilt?: number; perspective?: number; scale?: number } = {}) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const shouldReduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (shouldReduce) return;
      const node = tiltRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const rotateY = ((x - rect.width / 2) / rect.width) * maxTilt * 2;
      const rotateX = -((y - rect.height / 2) / rect.height) * maxTilt * 2;

      node.style.transform = `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;

      if (glareRef.current) {
        glareRef.current.style.setProperty("--mx", `${x}px`);
        glareRef.current.style.setProperty("--my", `${y}px`);
        glareRef.current.style.opacity = "1";
      }
    },
    [shouldReduce, maxTilt, perspective, scale]
  );

  const handleLeave = useCallback(() => {
    if (shouldReduce) return;
    const node = tiltRef.current;
    if (!node) return;
    node.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale(1)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  }, [shouldReduce, perspective]);

  useEffect(() => {
    if (shouldReduce) return;
    const node = tiltRef.current;
    if (!node) return;
    node.addEventListener("mousemove", handleMove as any);
    node.addEventListener("mouseleave", handleLeave);
    return () => {
      node.removeEventListener("mousemove", handleMove as any);
      node.removeEventListener("mouseleave", handleLeave);
    };
  }, [handleMove, handleLeave, shouldReduce]);

  return { tiltRef, glareRef };
}
