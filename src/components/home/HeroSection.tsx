"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, ArrowRight, Play, Terminal, HardDrive, Code2 } from "lucide-react";
import type { Course } from "@/types/curriculum";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  courses: Course[];
  topicsCount: number;
  questionsCount: number;
  completedCount: number;
  overallPct: number;
}

const PREVIEW_TABS = [
  { code: "BİL103", slug: "bil103", title: "Algoritma ve Programlama I", subtitle: "Ruby · Bloklar, each/map & Truthiness", snippet: "sayilar = [1, 2, 3, 4]\nkareler = sayilar.map { |x| x ** 2 }\n# => [1, 4, 9, 16]", meta: "1. Sınıf · Güz · 6 AKTS" },
  { code: "TBMAT111", slug: "tbmat111", title: "Matematik I", subtitle: "Arc Denklemler, Limit, Türev & İntegral", snippet: "d/dx [cosh(u)] = +u' * sinh(u)\narcsin(x) ∈ [-π/2, π/2]", meta: "1. Sınıf · Güz · 6 AKTS" },
  { code: "BİL101", slug: "bil101", title: "Bilgisayar Mühendisliğine Giriş", subtitle: "IEEE 754 Tek Noktalı Kaydırma & Branching", snippet: "BEQ R1, R2, offset\nTarget = (PC + 4) + (offset << 2)", meta: "1. Sınıf · Güz · 4 AKTS" },
] as const;

const STATS = [
  { label: "Ders", value: 0, target: 23, suffix: "" },
  { label: "Konu", value: 0, target: 0, suffix: "" }, // set dynamically
  { label: "Soru", value: 0, target: 0, suffix: "" }, // set dynamically
  { label: "Tamamlanma", value: 0, target: 0, suffix: "%" },
] as const;

  const RIGHT_STATS = [STATS[0], STATS[2], STATS[3]];

export function HeroSection({
  searchQuery,
  onSearchChange,
  courses,
  topicsCount,
  questionsCount,
  completedCount,
  overallPct,
}: HeroSectionProps) {
  const [activeCode, setActiveCode] = useState<string>(PREVIEW_TABS[0].code);
  const currentTab = PREVIEW_TABS.find((t) => t.code === activeCode) || PREVIEW_TABS[0];
  const shouldReduceMotion = useReducedMotion();
  const statsRef = useRef<HTMLDivElement>(null);
  const tickerDone = useRef(false);

  // Fluid numeric ticker on load via GSAP
  useEffect(() => {
    if (shouldReduceMotion || tickerDone.current) return;
    const tl = gsap.timeline();
    const targets = [
      { node: document.querySelector("[data-ticker='ders']"), target: courses.length },
      { node: document.querySelector("[data-ticker='konu']"), target: topicsCount },
      { node: document.querySelector("[data-ticker='soru']"), target: questionsCount },
      { node: document.querySelector("[data-ticker='tamam']"), target: overallPct },
    ];
    targets.forEach(({ node, target }) => {
      if (!node) return;
      tl.fromTo(
        node as any,
        { innerText: 0 },
        {
          innerText: target,
          duration: 1.4,
          ease: "power2.out",
          snap: { innerText: 1 },
          onUpdate: function () {
            (node as HTMLElement).textContent = Math.round(this.targets()[0].innerText).toLocaleString("tr-TR");
          },
        },
        "<0.15"
      );
    });
    tickerDone.current = true;
    return () => {
      tl.kill();
    };
  }, [courses.length, topicsCount, questionsCount, overallPct, shouldReduceMotion]);

  // Parallax on hero text via ScrollTrigger
  useEffect(() => {
    if (shouldReduceMotion) return;
    const text = document.querySelector(".hero-display");
    const sub = document.querySelector(".hero-sub");
    if (!text || !sub) return;
    gsap.to(text, {
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom center",
        scrub: 1,
      },
      y: -60,
      opacity: 0.5,
    });
    gsap.to(sub, {
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom center",
        scrub: 1,
      },
      y: 40,
    });
    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [shouldReduceMotion]);

  return (
    <section
      className="hero-section relative border-b border-border bg-background py-16 lg:py-28"
    >
      {/* Parallax data modules — float above content */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 flex gap-8 lg:gap-16 z-10" ref={statsRef}>
        {STATS.map((s) => (
          <div
            key={s.label}
            className="flex flex-col gap-1"
            data-ticker={s.label.toLowerCase().replace(" ", "") as any}
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-metric">
              {s.label}
            </span>
            <span className="font-syne text-2xl font-bold text-white tabular-nums tracking-tight">
              {s.label === "Ders" ? courses.length : s.label === "Konu" ? topicsCount : s.label === "Soru" ? questionsCount : overallPct}{s.suffix}
            </span>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left — Editorial typography + search */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-white">OMÜ // BİL-CENG // ARŞİV</span>
            </div>

            <h1
              className="hero-display mt-6 text-5xl font-syne font-bold tracking-[-0.04em] leading-[1.02] text-white sm:text-7xl lg:text-8xl"
            >
              OMÜ BİLGİSAYAR KAYNAK
            </h1>
            <p className="hero-sub mt-4 max-w-[62ch] text-lg leading-relaxed text-muted-foreground font-light">
              Ders kaynakları &amp; not paylaşım arşivi. 23 ders, 55+ konu
              anlatımı, MIT OCW referansları ve öğrenci katkıları tek cinematic
              çalışma alanında.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="relative flex-1 w-full sm:w-96">
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <Search strokeWidth={1.6} className="h-4 w-4 text-metric" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Ders kodu veya konu ara (BİL103, AVL, Türev)..."
                  aria-label="Arşiv içinde ara"
                  className="h-12 w-full rounded-xl border border-border/70 bg-card pr-4 pl-10 text-sm text-white placeholder-metric/60 transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                />
              </div>
              <div className="flex items-end gap-3 w-full sm:w-auto">
                <Link
                  href="/sorular"
                  className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <Play strokeWidth={1.75} className="h-4 w-4" />
                  <span>Deneme Başlat</span>
                </Link>
                <a
                  href="#mufredat"
                  className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-white/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <span>Arşivi Aç</span>
                  <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right — Interactive studio frame with live preview */}
          <div className="lg:col-span-5">
            <div className="relative isolate overflow-hidden rounded-2xl border border-border/70 bg-card shadow-surface group">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="flex items-center justify-between border-b border-border/60 bg-white/5 px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-white">
                  <Terminal strokeWidth={1.75} className="h-3.5 w-3.5 text-accent" />
                  <span>Canlı Ders Önizleme</span>
                </div>
                <div className="flex gap-1">
                  {PREVIEW_TABS.map((tab) => (
                    <button
                      key={tab.code}
                      type="button"
                      onClick={() => setActiveCode(tab.code)}
                      className={`h-7 cursor-pointer rounded-md px-2 font-mono text-[10.5px] font-semibold transition-colors duration-150 ${
                        tab.code === activeCode
                          ? "bg-accent text-black"
                          : "text-muted-foreground hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {tab.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-metric">
                      {currentTab.meta}
                    </div>
                    <h2 className="mt-1 truncate text-base font-semibold tracking-tight text-white">
                      {currentTab.title}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {currentTab.subtitle}
                    </p>
                  </div>
                  <Link
                    href={`/ders/${currentTab.slug}`}
                    aria-label={`${currentTab.code} dersine git`}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border/70 bg-white/5 px-2.5 text-xs font-medium text-white transition-colors duration-150 hover:border-accent/50 hover:text-accent"
                  >
                    <span>Aç</span>
                    <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-white/80">
                  <code>{currentTab.snippet}</code>
                </pre>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
                  {RIGHT_STATS.map((s) => (
                    <div key={s.label} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                      <div className="font-mono text-[10px] uppercase text-metric">
                        {s.label}
                      </div>
                      <div className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                        {s.label === "Ders" ? courses.length : s.label === "Soru" ? questionsCount : overallPct}{s.suffix}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Contributor / metadata marquee strip */}
            <div className="mt-6 overflow-hidden rounded-xl border border-border/60 bg-white/5">
              <div className="flex items-center gap-4 px-4 py-3 font-mono text-xs text-metric uppercase tracking-tighter">
                <span className="text-accent">Canlı:</span>
                <span className="animate-pulse flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Arşiv erişimi aktif</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
