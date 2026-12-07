"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Play, Search, Terminal, X } from "lucide-react";
import type { Course } from "@/types/curriculum";
import { useTiltCard } from "@/hooks/useTiltCard";
import { SPRING_DEFAULT, SPRING_TACTILE, TILT_PRESET } from "@/lib/motion";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  courses: Course[];
  topicsCount: number;
  questionsCount: number;
  completedCount: number;
  overallPct: number;
  resourcesCount?: number;
}

const PREVIEW_TABS = [
  {
    code: "BİL121",
    slug: "bil121",
    semester: "Y01",
    accent: "#0F766E",
    title: "Ayrık Matematik & Big-O",
    subtitle: "Önermeler Mantığı, İspatlar & Karmaşıklık",
    snippet:
      "T(n) = 2T(n/2) + O(n)\n# Master Teoremi (Durum 2) => Θ(n log n)",
    meta: "1. Yarıyıl · Güz · 5 AKTS",
    domain: "Teori & Algoritma",
  },
  {
    code: "BİL203",
    slug: "bil203",
    semester: "Y03",
    accent: "#9F1239",
    title: "Veri Yapıları",
    subtitle: "Bağlı Listeler, AVL Ağaçları & Heap",
    snippet:
      "int balance = height(node->left) - height(node->right);\nif (balance > 1 && key < node->left->key) return rightRotate(node);",
    meta: "3. Yarıyıl · Güz · 6 AKTS",
    domain: "Teori & Algoritma",
  },
  {
    code: "BİL308",
    slug: "bil308",
    semester: "Y06",
    accent: "#B45309",
    title: "Gömülü Sistemler & Mikrodenetleyiciler",
    subtitle: "MMIO, Kesmeler (ISR) & UART/SPI/I2C",
    snippet:
      "GPIOA->MODER |= (1U << (5 * 2)); // PA5 Output\nTIM2->CCR1 = duty_cycle;       // PWM Compare",
    meta: "6. Yarıyıl · Bahar · 5 AKTS",
    domain: "Donanım & Sistem",
  },
  {
    code: "TBMAT111",
    slug: "tbmat111",
    semester: "Y01",
    accent: "#00D4FF",
    title: "Kalkülüs I",
    subtitle: "Limit, Süreklilik, Türev & İntegral",
    snippet: "d/dx [arcsin(u)] = u' / √(1 - u²)\nlim_{x→0} sin(x)/x = 1",
    meta: "1. Yarıyıl · Güz · 6 AKTS",
    domain: "Temel Bilimler",
  },
] as const;

export function HeroSection({
  searchQuery,
  onSearchChange,
  courses,
  topicsCount,
  questionsCount,
  completedCount,
  overallPct,
  resourcesCount = 0,
}: HeroSectionProps) {
  const [activeCode, setActiveCode] = useState<string>(PREVIEW_TABS[0].code);
  const currentTab =
    PREVIEW_TABS.find((t) => t.code === activeCode) ?? PREVIEW_TABS[0];
  const shouldReduceMotion = useReducedMotion();
  const { tiltRef, glareRef } = useTiltCard(TILT_PRESET);

  const telemetry = [
    { label: "DERS", value: courses.length.toString().padStart(2, "0") },
    { label: "KONU", value: topicsCount.toLocaleString("tr-TR") },
    { label: "KAYNAK", value: resourcesCount.toLocaleString("tr-TR") },
    { label: "SORU", value: questionsCount.toLocaleString("tr-TR") },
    {
      label: "İLERLEME",
      value: `%${overallPct}`,
      hint: `${completedCount}/${topicsCount}`,
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-border bg-transparent py-10 lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Sol — Stüdyo Tipografisi, Arama & Telemetri */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_DEFAULT}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-card px-3.5 py-1.5 meta-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-foreground">OMÜ // BİL-CENG</span>
              <span className="text-metric">/</span>
              <span className="text-accent">STÜDYO KİTAPLIK v2</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.0] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.75rem]">
              OMÜ BİLGİSAYAR{" "}
              <span className="text-muted-foreground">KAYNAK ARŞİVİ.</span>
            </h1>

            <p className="mt-3.5 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
              1. yarıyıldan 8. yarıyıla tüm müfredat ciltleri; ders notları,
              çıkmış sorular, kod örnekleri ve tek tıkla A4 PDF çıktısı tek
              dokunsal çalışma masasında.
            </p>

            {/* Anında Arama & Ana Aksiyonlar */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center">
                  <Search strokeWidth={1.75} className="h-4 w-4 text-metric" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Ders kodu, konu veya kaynak ara (BİL121, Big-O, Kalkülüs)..."
                  aria-label="Kitaplık içinde anında ara"
                  className="h-11 w-full rounded-xl border border-border-strong bg-card pr-10 pl-10 text-sm text-foreground placeholder:text-metric transition-colors duration-150 focus:border-accent focus:outline-none"
                />
                {searchQuery.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Aramayı temizle"
                    className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center px-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/sorular"
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-transform duration-150 hover:opacity-90 active:scale-[0.98]"
                >
                  <Play strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>Deneme Başlat</span>
                </Link>
                <a
                  href="#mufredat"
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-strong bg-card px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-accent/60 hover:text-accent active:scale-[0.98]"
                >
                  <BookOpen strokeWidth={1.75} className="h-3.5 w-3.5 text-accent" />
                  <span>Kitaplığa İn</span>
                </a>
              </div>
            </div>

            {/* Stüdyo Telemetri Şeridi */}
            <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-border-strong bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:grid-cols-5">
              {telemetry.map((item, idx) => (
                <div
                  key={item.label}
                  className={`px-4 py-3 ${
                    idx !== 0
                      ? "border-t border-border sm:border-t-0 sm:border-l"
                      : ""
                  }`}
                >
                  <div className="meta-mono text-[10px] font-semibold tracking-widest text-metric">
                    {item.label}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="meta-mono text-lg font-semibold text-foreground">
                      {item.value}
                    </span>
                    {item.hint && (
                      <span className="meta-mono text-[10px] text-metric">
                        ({item.hint})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Sağ — İnteraktif 3D Cilt Sırtı Rafı + Canlı Teknik Önizleme */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_DEFAULT, delay: 0.06 }}
            style={{ perspective: "var(--perspective-3d)" }}
            className="lg:col-span-5"
          >
            {/* 3D Fiziksel Cilt Sırtı Rafı */}
            <div className="mb-3 grid grid-cols-4 gap-2.5 px-1">
              {PREVIEW_TABS.map((tab) => {
                const active = tab.code === activeCode;
                return (
                  <motion.button
                    key={tab.code}
                    type="button"
                    onClick={() => setActiveCode(tab.code)}
                    onMouseEnter={() => setActiveCode(tab.code)}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { y: active ? -8 : 0, scale: active ? 1.03 : 1 }
                    }
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -8, scale: 1.03 }
                    }
                    transition={SPRING_TACTILE}
                    className={`group relative flex h-24 cursor-pointer flex-col justify-between overflow-hidden rounded-t-xl rounded-b-md border px-2.5 py-2.5 text-left transition-colors ${
                      active
                        ? "border-accent/60 bg-surface-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_28px_-12px_rgba(0,0,0,0.9)]"
                        : "border-border bg-surface-1/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-border-strong"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-full rounded-full"
                      style={{
                        backgroundColor: active ? "var(--accent)" : tab.accent,
                      }}
                    />
                    <div className="meta-mono text-[10px] font-bold tracking-wider text-foreground">
                      {tab.code}
                    </div>
                    <div className="flex items-center justify-between meta-mono text-[9.5px] text-metric">
                      <span>{tab.semester}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? "bg-accent" : "bg-border-strong"
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Raf Tabanı (Shelf Ledge) */}
            <div aria-hidden="true" className="shelf-ledge mb-3" />

            {/* Seçili Cilt Teknik Önizleme Kartı */}
            <div
              ref={tiltRef}
              className="surface-tactile relative overflow-hidden rounded-2xl"
            >
              <div ref={glareRef} className="specular-glare" />

              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1.5 bg-accent/85"
              />

              <div className="flex items-center justify-between border-b border-border bg-surface-2/60 px-4 py-2.5 pl-6">
                <div className="flex items-center gap-2 meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-foreground">
                  <Terminal strokeWidth={1.75} className="h-3.5 w-3.5 text-accent" />
                  <span>Seçili Cilt · {currentTab.code}</span>
                </div>
                <span className="meta-mono text-[10px] text-metric">
                  {currentTab.domain}
                </span>
              </div>

              <div className="p-5 pl-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTab.code}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={SPRING_TACTILE}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="meta-mono text-[10.5px] text-metric">
                          {currentTab.meta}
                        </div>
                        <h2 className="mt-1 truncate font-display text-base font-bold text-foreground">
                          {currentTab.title}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {currentTab.subtitle}
                        </p>
                      </div>
                      <Link
                        href={`/ders/${currentTab.slug}`}
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-surface-2 px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        <span>Cildi Aç</span>
                        <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <pre className="mt-3.5 overflow-x-auto rounded-xl border border-border bg-surface-0 p-3 font-mono text-[11.5px] leading-relaxed text-foreground/90">
                      <code>{currentTab.snippet}</code>
                    </pre>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-3.5 flex items-center justify-between border-t border-border pt-2.5 meta-mono text-[10.5px] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>CANLI MÜFREDAT</span>
                  </span>
                  <Link
                    href="/katki"
                    className="text-accent transition-colors hover:underline"
                  >
                    + PR / Kaynak Ekle
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
