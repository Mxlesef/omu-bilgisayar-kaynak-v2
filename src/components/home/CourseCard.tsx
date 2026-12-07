"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Download, FolderOpen } from "lucide-react";
import type { Course, ResourceType, SourceCategory } from "@/types/curriculum";
import { RESOURCE_TYPE_META } from "@/types/curriculum";
import { useTiltCard } from "@/hooks/useTiltCard";
import { SourceBadge } from "@/components/SourceBadge";
import { SPRING_TACTILE, TILT_PRESET } from "@/lib/motion";

interface CourseCardProps {
  course: Course;
  topicsCount: number;
  questionsCount: number;
  progressPct: number;
  categories: SourceCategory[];
  onOpenPdf: (course: Course) => void;
  resourcesCount?: number;
  resourceTypes?: ResourceType[];
}

export function CourseCard({
  course,
  topicsCount,
  questionsCount,
  progressPct,
  categories,
  onOpenPdf,
  resourcesCount = 0,
  resourceTypes = [],
}: CourseCardProps) {
  const ratio = Math.min(1, Math.max(0, progressPct / 100));
  const shouldReduceMotion = useReducedMotion();
  const { tiltRef, glareRef } = useTiltCard(TILT_PRESET);

  const semesterCode = `Y${String(course.semester).padStart(2, "0")}`;

  return (
    <motion.div
      style={{ perspective: "var(--perspective-3d)" }}
      whileHover={shouldReduceMotion ? undefined : { y: -7 }}
      transition={SPRING_TACTILE}
      className="group relative h-full pr-2"
    >
      {/* Sağ Kenar Çift Katmanlı Sayfa Destesi (Page-Edge Stack) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2.5 right-0.5 w-3 rounded-r-xl border-y border-r border-border bg-surface-2/85 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:translate-x-1.5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1.5 right-1 w-2.5 rounded-r-xl border-y border-r border-border-strong bg-surface-1 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:translate-x-0.5"
      />

      <div
        ref={tiltRef}
        className="surface-tactile relative flex h-full overflow-hidden rounded-xl"
      >
        {/* Speküler Işık Yansıması */}
        <div ref={glareRef} className="specular-glare" />

        {/* Sol Gömülü Fiziksel Cilt Sırtı (Spine + Oluk Gölgesi) */}
        <div className="relative flex w-12 shrink-0 flex-col items-center justify-between border-r border-border-strong bg-surface-2 py-4 shadow-[inset_-8px_0_16px_rgba(0,0,0,0.55)]">
          {/* Üst metal perçin + ders aksan şeridi */}
          <div className="flex flex-col items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full border border-white/25 bg-surface-0"
            />
            <span
              aria-hidden="true"
              className="h-8 w-1.5 rounded-full transition-all duration-300 group-hover:h-11"
              style={{
                backgroundColor: course.accentColor || "var(--accent)",
              }}
            />
          </div>

          {/* Dikey yarıyıl damgası */}
          <div
            className="meta-mono select-none text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground transition-colors duration-200 group-hover:text-foreground"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {semesterCode} · {course.term}
          </div>

          {/* Dokunsal sırt olukları + alt perçin */}
          <div aria-hidden="true" className="flex flex-col items-center gap-1.5">
            <span className="h-px w-5 bg-white/18" />
            <span className="h-px w-5 bg-white/12" />
            <span className="mt-1 h-1.5 w-1.5 rounded-full border border-white/25 bg-surface-0" />
          </div>
        </div>

        {/* Sağ Ana Cilt Kapağı */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-5">
          <div>
            {/* Üst Meta Satırı */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-border-strong bg-surface-0 px-2 py-0.5 meta-mono text-xs font-bold text-accent">
                  {course.code}
                </span>
                <span className="meta-mono text-[11px] font-medium text-metric">
                  {course.semester}. Yarıyıl
                </span>
              </div>
              <span className="meta-mono text-[11px] text-metric">
                {course.ects} AKTS
              </span>
            </div>

            {/* Başlık & Kategori */}
            <Link
              href={`/ders/${course.slug}`}
              className="mt-3.5 block cursor-pointer focus-visible:outline-none"
            >
              <h4 className="font-display text-lg font-bold leading-snug text-foreground transition-colors duration-200 group-hover:text-accent">
                {course.name}
              </h4>
              <p className="mt-1 truncate meta-mono text-[11px] text-metric">
                {course.englishName}
              </p>
            </Link>

            {course.domain && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-border bg-surface-0 px-2 py-0.5 meta-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                <FolderOpen className="h-3 w-3 text-accent" />
                <span>{course.domain}</span>
              </div>
            )}

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {course.description}
            </p>

            {/* Kaynak Türleri ve Akademik Kaynak Rozetleri */}
            {(resourceTypes.length > 0 || categories.length > 0) && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {resourceTypes.slice(0, 3).map((rt) => (
                  <span
                    key={rt}
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 meta-mono text-[10px] font-semibold ${RESOURCE_TYPE_META[rt].badgeClass}`}
                  >
                    {RESOURCE_TYPE_META[rt].label}
                  </span>
                ))}
                {categories.slice(0, 2).map((cat) => (
                  <SourceBadge key={cat} category={cat} compact />
                ))}
              </div>
            )}
          </div>

          {/* Alt Telemetri & Aksiyonlar */}
          <div className="mt-5 border-t border-border pt-4">
            <div className="mb-2.5 flex items-center justify-between gap-2 meta-mono text-[11px] text-muted-foreground">
              <span>
                <strong className="text-foreground">{resourcesCount}</strong> Kaynak
                {" · "}
                {topicsCount} Konu
                {" · "}
                {questionsCount} Soru
              </span>
              <span
                className={`font-semibold ${
                  progressPct === 100 ? "text-emerald-400" : "text-foreground"
                }`}
              >
                %{progressPct}
              </span>
            </div>

            <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-surface-0">
              <div
                className={`h-full origin-left rounded-full transition-transform duration-500 ${
                  progressPct === 100 ? "bg-emerald-400" : "bg-accent"
                }`}
                style={{ transform: `scaleX(${ratio})` }}
              />
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Link
                href={`/ders/${course.slug}`}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface-2 px-3 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-accent/60 hover:text-accent active:scale-[0.98]"
              >
                <span>Cildi Aç</span>
                <ArrowRight
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
              <button
                type="button"
                onClick={() => onOpenPdf(course)}
                aria-label={`${course.code} PDF indir`}
                title="PDF İndirme Stüdyosunu Aç"
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-0 px-3 meta-mono text-xs font-semibold text-foreground transition-colors duration-150 hover:border-accent/60 hover:text-accent active:scale-[0.98]"
              >
                <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
