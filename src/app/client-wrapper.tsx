"use client";

import { useRef } from "react";
import { MotionConfig } from "framer-motion";
import { SpatialNavbar as Navbar } from "@/components/layout/SpatialNavbar";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/ui/Preloader";
import { ParticleDepth } from "@/components/layers/ParticleDepth";
import { useLenis } from "@/hooks/useLenis";
import { SPRING_DEFAULT } from "@/lib/motion";

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<unknown>(null);
  useLenis(lenisRef);

  return (
    <MotionConfig reducedMotion="user" transition={SPRING_DEFAULT}>
      <div className="relative flex min-h-screen flex-col">
        <Preloader />
        <ParticleDepth />
        <Navbar />
        <main className="relative flex-1">{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
