import type { Transition } from "framer-motion";

/**
 * Tasarım Anayasası — Merkezi Yaylı Hareket Fiziği ve 3D Tilt Sabitleri
 */
export const SPRING_DEFAULT: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export const SPRING_TACTILE: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 26,
  mass: 0.55,
};

export const SPRING_SMOOTH: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 30,
  mass: 1,
};

export const TILT_PRESET = {
  maxTilt: 6,
  perspective: 1000,
  scale: 1.01,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
} as const;
