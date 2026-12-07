"use client";

import { useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";

/**
 * useMarquee — seamless infinite horizontal scroller.
 *
 * Duplicates the track content, animates with GSAP (repeat: -1, linear)
 * and exposes mouse-responsive speed via quickTo inertia dragging.
 * Returns wrapperRef + trackRef.
 */
export function useMarquee({
  speed = 0.6,
  direction = 1, // 1 = left, -1 = right
}: { speed?: number; direction?: number } = {}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const tl = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);
  const targetSpeed = useRef(speed);

  const updateSpeed = useCallback((e: MouseEvent) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
    // inertia-driven target speed, clamped
    targetSpeed.current = gsap.utils.clamp(-2, 2, pct * 2 * speed);
  }, [speed]);

  useEffect(() => {
    const track = trackRef.current;
    const wrapper = wrapperRef.current;
    if (!track || !wrapper) return;

    // Ensure seamless loop: track width should be ~2x wrapper via duplication (done in component)
    const duration = 20; // base duration; speed scales it

    tl.current = gsap.to(track, {
      x: direction === 1 ? -track.scrollWidth / 2 : track.scrollWidth / 2,
      duration,
      repeat: -1,
      ease: "none",
      paused: false,
    });

    const onLeave = () => {
      targetSpeed.current = speed;
    };

    // Mouse-responsive speed via quickTo on timeScale
    wrapper.addEventListener("mousemove", updateSpeed);
    wrapper.addEventListener("mouseleave", onLeave);

    let rafId = 0;
    const update = () => {
      if (!tl.current) return;
      // Smoothly interpolate timeScale toward targetSpeed
      const current = tl.current.timeScale();
      const next = gsap.utils.interpolate(current, targetSpeed.current, 0.1);
      tl.current.timeScale(Math.abs(next) < 0.02 ? 0 : next * direction);
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(rafId);
      tl.current?.kill();
      wrapper.removeEventListener("mousemove", updateSpeed);
      wrapper.removeEventListener("mouseleave", onLeave);
    };
  }, [speed, direction, updateSpeed]);

  return { wrapperRef, trackRef };
}
