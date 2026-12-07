"use client";

import { useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

/**
 * ParticleDepth — dark interactive WebGL depth layer behind typography.
 *
 * A subtle point-cloud / wireframe "infinite archive" metaphor that gently
 * ripples based on scroll and cursor. Vanilla Three.js with useRef/useEffect
 * (no @react-three/fiber) to stay compatible with React 19 peer deps.
 *
 * Respects prefers-reduced-motion (renders a static CSS gradient fallback
 * via data attribute) and caps devicePixelRatio for performance.
 */
export function ParticleDepth() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const reduced = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
  }, []);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const camera = new THREE.PerspectiveCamera(
      60,
      canvas.clientWidth / canvas.clientHeight || 1,
      0.1,
      100
    );
    camera.position.z = 40;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x030303, 0);

    // Point-cloud "archive" — particles arranged on a torus-like volume
    const count = 1600;
    const positions = new Float32Array(count * 3);
    const offsets = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      const r = 12 + Math.random() * 18;
      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = r * Math.cos(theta);
      offsets[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.15 + Math.random() * 0.3;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: `
        attribute float aOffset;
        attribute float aSpeed;
        varying float vAlpha;
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;
        void main() {
          vec3 pos = position;
          // Gentle ripple based on time + scroll + mouse
          float wave = sin(uTime * aSpeed + aOffset + uScroll * 0.5) * 1.2;
          float dist = length(pos);
          wave *= smoothstep(28.0, 10.0, dist);
          pos += normal * wave * 0.6;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.35 + 0.15 * sin(uTime * 0.5 + aOffset);
          gl_PointSize = 1.6 * (1.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          if (r > 0.5) discard;
          float glow = 1.0 - smoothstep(0.0, 0.5, r);
          gl_FragColor = vec4(0.75, 0.82, 0.9, vAlpha * glow * 0.5);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const mouse = new THREE.Vector2(0, 0);
    const targetMouse = new THREE.Vector2(0, 0);
    let scroll = 0;

    const onMove = (e: MouseEvent) => {
      targetMouse.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
    };
    const onScroll = () => {
      scroll = window.scrollY / window.innerHeight;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    const start = performance.now();
    const loop = (time: number) => {
      const elapsed = (time - start) * 0.001;
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uScroll.value = scroll;
      mouse.lerp(targetMouse, 0.1);
      material.uniforms.uMouse.value.copy(mouse);

      // Slow rotation of the whole cloud
      points.rotation.x += 0.0015;
      points.rotation.y += 0.0025;

      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [reduced, resize]);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      aria-hidden="true"
      data-reduced={reduced ? "true" : "false"}
    >
      <canvas ref={canvasRef} className="inset-0 w-full h-full block" />
      {/* CSS fallback for reduced motion */}
      {reduced && (
        <div className="inset-0 w-full h-full bg-[radial-gradient(600px_circle_at_50%_-10%,_rgba(0,212,255,0.03)_0%_,_transparent_50%)]" />
      )}
    </div>
  );
}
