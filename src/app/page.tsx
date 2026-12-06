"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Download, LayoutGrid, List } from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import {
  SOURCE_CATEGORY_META,
  type Course,
  type SourceCategory,
} from "@/types/curriculum";
import { SourceBadge } from "@/components/SourceBadge";
import { PdfExportModal } from "@/components/PdfExportModal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerReveal";
import { HeroSection } from "@/components/home/HeroSection";
import { BentoShowcase } from "@/components/home/BentoShowcase";
import { CourseCard } from "@/components/home/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Marquee } from "@/components/workspace/Marquee";

const YEARS: { value: "all" | 1 | 2 | 3 | 4; label: string; short: string }[] =
  [
    { value: "all", label: "Tüm Sınıflar", short: "Tümü" },
    { value: 1, label: "1. Sınıf — Temeller", short: "1. Sınıf" },
    { value: 2, label: "2. Sınıf — Çekirdek", short: "2. Sınıf" },
    { value: 3, label: "3. Sınıf — Sistem", short: "3. Sınıf" },
    { value: 4, label: "4. Sınıf — İleri", short: "4. Sınıf" },
  ];

const YEAR_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: "1. Sınıf — Temeller",
  2: "2. Sınıf — Çekirdek Mühendislik",
  3: "3. Sınıf — Sistem ve Kuram",
  4: "4. Sınıf — İleri ve Seçmeli",
};

export default function HomePage() {
  const { courses, topics, questions, progress } = useStudy();
  const shouldReduceMotion = useReducedMotion();
  const [selectedYear, setSelectedYear] = useState<"all" | 1 | 2 | 3 | 4>("all");
  const [selectedSource, setSelectedSource] = useState<SourceCategory | "all">("all");
  const [viewMode, setViewMode] = useState<"bento" | "list">("bento");
  const [searchQuery, setSearchQuery] = useState("");
  const [pdfCourse, setPdfCourse] = useState<Course | null>(null);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return courses.filter((course) => {
      if (selectedYear !== "all" && course.year !== selectedYear) return false;
      if (selectedSource !== "all") {
        const courseTopics = topics.filter((t) => t.courseId === course.id);
        const courseQuestions = questions.filter((qs) => qs.courseId === course.id);
        const hasSource =
          (course.sources ?? []).some((s) => s.category === selectedSource) ||
          courseTopics.some((t) => (t.sources ?? []).some((s) => s.category === selectedSource)) ||
          courseQuestions.some((qs) => qs.source?.category === selectedSource);
        if (!hasSource) return false;
      }
      if (q) {
        const hit =
          course.code.toLocaleLowerCase("tr-TR").includes(q) ||
          course.name.toLocaleLowerCase("tr-TR").includes(q) ||
          course.englishName.toLocaleLowerCase("tr-TR").includes(q) ||
          course.description.toLocaleLowerCase("tr-TR").includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [courses, topics, questions, selectedYear, selectedSource, searchQuery]);

  const yearGroups = useMemo(() => {
    const map = new Map<1 | 2 | 3 | 4, { year: 1 | 2 | 3 | 4; title: string; items: Course[]; totalTopics: number }>();
    for (const c of filteredCourses) {
      const topicCount = topics.filter((t) => t.courseId === c.id).length;
      const existing = map.get(c.year);
      if (existing) {
        existing.items.push(c);
        existing.totalTopics += topicCount;
      } else {
        map.set(c.year, {
          year: c.year,
          title: YEAR_TITLES[c.year],
          items: [c],
          totalTopics: topicCount,
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.year - b.year)
      .map((g) => ({
        ...g,
        items: [...g.items].sort(
          (a, b) => a.semester - b.semester || a.code.localeCompare(b.code, "tr-TR")
        ),
      }));
  }, [filteredCourses, topics]);

  const completedCount = progress.completedTopicIds.length;
  const overallPct = topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  // Metadata for the infinite marquee
  const marqueeItems = useMemo(() => {
    const codes = courses.map((c) => c.code);
    const names = ["OMÜ BİLGİSAYAR KAYNAK", "CANLI ARŞİV", "NOT PAYLAŞ", "DERS KAYNAKLARI", "BİL-CENG", "AKADEMİK ARŞİV"];
    return [...names, ...codes];
  }, [courses]);

  return (
    <div className="bg-background">
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        courses={courses}
        topicsCount={topics.length}
        questionsCount={questions.length}
        completedCount={completedCount}
        overallPct={overallPct}
      />

      {/* Metadata marquee — infinite horizontal scroller */}
      <section className="border-y border-border/40 bg-white/3 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Marquee items={marqueeItems} className="w-full" />
        </div>
      </section>

      <BentoShowcase
        completedCount={completedCount}
        topicsCount={topics.length}
        overallPct={overallPct}
      />

      {/* Main Curriculum Section */}
      <section id="mufredat" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[256px_1fr]">
          {/* Sticky Left Control Rail */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-8 rounded-2xl border border-border/60 bg-card p-6 shadow-surface">
              <div>
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-metric">
                  Sınıf Düzeyi
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5 lg:flex-col">
                  {YEARS.map((yr) => {
                    const active = selectedYear === yr.value;
                    return (
                      <button
                        key={yr.value}
                        type="button"
                        onClick={() => setSelectedYear(yr.value)}
                        className={`relative isolate min-h-10 cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                          active
                            ? "bg-white/5 text-white border border-white/10"
                            : "text-muted-foreground hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="relative z-10 hidden lg:inline">{yr.label}</span>
                        <span className="relative z-10 lg:hidden">{yr.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border/50 pt-5">
                <label htmlFor="source-filter-rail" className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-metric">
                  Kaynak Türü
                </label>
                <select
                  id="source-filter-rail"
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value as SourceCategory | "all")}
                  className="mt-3 h-10 w-full cursor-pointer rounded-xl border border-border/60 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
                >
                  <option value="all">Tüm Kaynak Türleri</option>
                  {Object.entries(SOURCE_CATEGORY_META).map(([key, meta]) => (
                    <option key={key} value={key}>{meta.label}</option>
                  ))}
                </select>
              </div>

              <div className="border-t border-border/50 pt-5">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-metric">
                  Görünüm
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("bento")}
                    className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                      viewMode === "bento"
                        ? "border-white bg-white text-black"
                        : "border-border/60 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <LayoutGrid strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>Kartlar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                      viewMode === "list"
                        ? "border-white bg-white text-black"
                        : "border-border/60 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <List strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>Liste</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Curriculum Content */}
          <div className="min-w-0 space-y-16">
            {filteredCourses.length === 0 ? (
              <EmptyState
                title="Ders Bulunamadı"
                description="Seçtiğiniz filtrelere uygun ders bulunamadı. Aramayı veya sınıf filtresini sıfırlayabilirsiniz."
                actionLabel="Filtreleri Sıfırla"
                onAction={() => {
                  setSelectedYear("all");
                  setSelectedSource("all");
                  setSearchQuery("");
                }}
              />
            ) : (
              yearGroups.map((group) => (
                <div key={group.year} className="space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/50 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="rounded-md border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white">
                        0{group.year}
                      </span>
                      <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                        {group.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-metric">
                      {group.items.length} Ders · {group.totalTopics} Konu
                    </span>
                  </div>

                  {viewMode === "bento" ? (
                    <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((course, idx) => {
                        const courseTopics = topics.filter((t) => t.courseId === course.id);
                        const courseQuestions = questions.filter((q) => q.courseId === course.id);
                        const doneTopics = courseTopics.filter((t) => progress.completedTopicIds.includes(t.id)).length;
                        const pct = courseTopics.length > 0 ? Math.round((doneTopics / courseTopics.length) * 100) : 0;
                        const uniqueCategories = Array.from(
                          new Set([
                            ...(course.sources ?? []).map((s) => s.category),
                            ...courseTopics.flatMap((t) => (t.sources ?? []).map((s) => s.category)),
                            ...courseQuestions.map((q) => q.source?.category).filter(Boolean),
                          ])
                        ).slice(0, 3);

                        const spanWide = group.items.length % 2 === 1 && idx === group.items.length - 1 ? "lg:col-span-2" : "";

                        return (
                          <StaggerItem key={course.id} className={spanWide}>
                            <CourseCard
                              course={course}
                              topicsCount={courseTopics.length}
                              questionsCount={courseQuestions.length}
                              progressPct={pct}
                              categories={uniqueCategories}
                              onOpenPdf={setPdfCourse}
                            />
                          </StaggerItem>
                        );
                      })}
                    </StaggerGroup>
                  ) : (
                    <div className="divide-y divide-border/50 rounded-2xl border border-border/60 bg-card p-5 shadow-surface">
                      {group.items.map((course) => {
                        const courseTopics = topics.filter((t) => t.courseId === course.id);
                        const courseQuestions = questions.filter((q) => q.courseId === course.id);
                        return (
                          <div key={course.id} className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 items-start gap-4">
                              <span className="w-24 shrink-0 font-mono text-xs font-semibold text-accent">
                                {course.code}
                              </span>
                              <div className="min-w-0">
                                <Link
                                  href={`/ders/${course.slug}`}
                                  className="block truncate text-sm font-semibold text-white transition-colors duration-200 hover:text-accent"
                                >
                                  {course.name}
                                </Link>
                                <div className="mt-0.5 font-mono text-[11px] tabular-nums text-metric">
                                  {course.ects} AKTS · {courseTopics.length} Konu · {courseQuestions.length} Soru
                                </div>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPdfCourse(course)}
                                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-border/60 px-3 text-xs font-medium text-white transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                              >
                                <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
                                <span>PDF</span>
                              </button>
                              <Link
                                href={`/ders/${course.slug}`}
                                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97]"
                              >
                                <span>Aç</span>
                                <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Source Citation Architecture */}
      <section className="border-t border-border/40 bg-white/3 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 rounded-2xl border border-border/60 bg-card p-8 shadow-surface lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                Kaynak Atıf Mimarisi
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Şeffaf Kaynakça ile Doğrulanmış Bilgi.
              </h2>
              <p className="mt-3 max-w-[45ch] text-sm leading-relaxed text-muted-foreground">
                Her konu anlatımı ve soru; ders notları, açık üniversite dersleri ve
                standart bilgisayar bilimi literatürüne referansla sunulur.
              </p>
            </div>
            <div className="divide-y divide-border/50 border-t border-b border-border/50 lg:col-span-7">
              {(Object.keys(SOURCE_CATEGORY_META) as SourceCategory[]).map((cat, idx) => {
                const meta = SOURCE_CATEGORY_META[cat];
                return (
                  <div key={cat} className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs tabular-nums text-metric">0{idx + 1}</span>
                      <SourceBadge category={cat} />
                    </div>
                    <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{meta.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {pdfCourse && (
        <PdfExportModal
          open={Boolean(pdfCourse)}
          onClose={() => setPdfCourse(null)}
          course={pdfCourse}
          topics={topics.filter((t) => t.courseId === pdfCourse.id)}
          questions={questions.filter((q) => q.courseId === pdfCourse.id)}
          initialScope="full"
        />
      )}
    </div>
  );
}
