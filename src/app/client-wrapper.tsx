"use client";

import { Suspense, useEffect, useRef } from "react";
import { SpatialNavbar as Navbar } from "@/components/layout/SpatialNavbar";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/ui/Preloader";
import { ParticleDepth } from "@/components/layers/ParticleDepth";
import { useLenis } from "@/hooks/useLenis";

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<any>(null);
  useLenis(lenisRef);

  return (
    <div className="relative flex min-h-screen flex-col">
      <Preloader />
      <ParticleDepth />
      <Navbar />
      <main className="flex-1 relative">{children}</main>
      <Footer />
    </div>
  );
}
