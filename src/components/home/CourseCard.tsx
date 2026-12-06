"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Download, Users2, HardDrive } from "lucide-react";
import type { Course, SourceCategory } from "@/types/curriculum";
import { useTiltCard } from "@/hooks/useTiltCard";
import { SourceBadge } from "@/components/SourceBadge";

interface CourseCardProps {
  course: Course;
  topicsCount: number;
  questionsCount: number;
  progressPct: number;
  categories: SourceCategory[];
  onOpenPdf: (course: Course) => void;
}

export function CourseCard({
  course,
  topicsCount,
  questionsCount,
  progressPct,
  categories,
  onOpenPdf,
}: CourseCardProps) {
  const ratio = Math.min(1, Math.max(0, progressPct / 100));
  const { tiltRef, glareRef } = useTiltCard({ maxTilt: 5, scale: 1.01 });

  return (
    <div
      ref={tiltRef}
      className="group relative flex h-full flex-col justify-between rounded-xl border border-white/10 bg-card/80 backdrop-blur-md shadow-surface transition-all duration-300 hover:border-white/20 hover:bg-card/95 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)]"
    >
      {/* Specular glare overlay */}
      <div ref={glareRef} className="specular-glare" />

      <div className="p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-semibold text-accent">
            {course.code}
          </span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-metric">
            {course.ects} AKTS · {course.type}
          </span>
        </div>

        <Link
          href={`/ders/${course.slug}`}
          className="mt-4 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
        >
          <h4 className="text-lg font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-accent">
            {course.name}
          </h4>
          <p className="mt-0.5 font-mono text-[11px] text-metric/70">
            {course.englishName}
          </p>
        </Link>

        <p className="mt-3 line-clamp-2 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <SourceBadge key={cat} category={cat} compact />
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="mb-3 flex items-center justify-between font-mono text-[11px] tabular-nums text-metric">
          <span>
            {topicsCount} Konu · {questionsCount} Soru
          </span>
          <span
            className={`font-bold ${
              progressPct === 100
                ? "text-emerald-500"
                : "text-white"
            }`}
          >
            %{progressPct}
          </span>
        </div>

        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full origin-left rounded-full transition-transform duration-500 ${
              progressPct === 100
                ? "bg-emerald-500"
                : "bg-accent"
            }`}
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/ders/${course.slug}`}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-white/5 px-3 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/10 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <span>Derse Git</span>
            <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onOpenPdf(course)}
            aria-label={`${course.code} PDF indir`}
            title="PDF İndirme Stüdyosunu Aç"
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-card px-3 text-xs font-semibold text-white transition-colors duration-200 hover:border-accent/50 hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>
        </div>

        {/* Metadata slide-over on hover — contributors & source */}
        <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase text-metric">
            <Users2 className="h-3 w-3 text-accent" />
            <span>Canlı Katkı</span>
          </div>
          <div className="mt-1.5 flex items-center gap-3 font-mono text-xs text-white/70">
            <span className="flex items-center gap-1">
              <HardDrive className="h-3 w-3 text-metric" />
              <span>{topicsCount} konu · {questionsCount} soru</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
              <span className="text-emerald-400">Güncel</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
