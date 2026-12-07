"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Layers,
  List,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import {
  COURSE_DOMAIN_META,
  RESOURCE_TYPE_META,
  SOURCE_CATEGORY_META,
  type Course,
  type CourseDomain,
  type ResourceType,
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
import { SPRING_DEFAULT, SPRING_TACTILE } from "@/lib/motion";

const SEMESTERS: Array<Course["semester"]> = [1, 2, 3, 4, 5, 6, 7, 8];
const DOMAINS = Object.keys(COURSE_DOMAIN_META) as CourseDomain[];
const RESOURCE_TYPES = Object.keys(RESOURCE_TYPE_META) as ResourceType[];

export default function HomePage() {
  const { courses, topics, questions, resources, progress } = useStudy();
  const shouldReduceMotion = useReducedMotion();

  const [selectedSemester, setSelectedSemester] = useState<
    "all" | Course["semester"]
  >("all");
  const [selectedDomain, setSelectedDomain] = useState<"all" | CourseDomain>(
    "all"
  );
  const [selectedResourceType, setSelectedResourceType] = useState<
    "all" | ResourceType
  >("all");
  const [viewMode, setViewMode] = useState<"shelf" | "index">("shelf");
  const [searchQuery, setSearchQuery] = useState("");
  const [pdfCourse, setPdfCourse] = useState<Course | null>(null);

  // Ders bazlı hızlı lookup haritaları
  const courseMaps = useMemo(() => {
    const topicsByCourse = new Map<string, typeof topics>();
    for (const t of topics) {
      const arr = topicsByCourse.get(t.courseId);
      if (arr) arr.push(t);
      else topicsByCourse.set(t.courseId, [t]);
    }

    const questionsByCourse = new Map<string, typeof questions>();
    for (const q of questions) {
      const arr = questionsByCourse.get(q.courseId);
      if (arr) arr.push(q);
      else questionsByCourse.set(q.courseId, [q]);
    }

    const resourcesByCourse = new Map<string, typeof resources>();
    for (const r of resources) {
      const arr = resourcesByCourse.get(r.courseId);
      if (arr) arr.push(r);
      else resourcesByCourse.set(r.courseId, [r]);
    }

    return { topicsByCourse, questionsByCourse, resourcesByCourse };
  }, [topics, questions, resources]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return courses.filter((course) => {
      if (
        selectedSemester !== "all" &&
        course.semester !== selectedSemester
      ) {
        return false;
      }

      if (selectedDomain !== "all" && course.domain !== selectedDomain) {
        return false;
      }

      const courseRes = courseMaps.resourcesByCourse.get(course.id) ?? [];

      if (selectedResourceType !== "all") {
        const expectedCategory =
          RESOURCE_TYPE_META[selectedResourceType].defaultCategory;
        const hasType = courseRes.some(
          (r) =>
            r.resourceType === selectedResourceType ||
            (!r.resourceType && r.category === expectedCategory)
        );
        if (!hasType) return false;
      }

      if (q) {
        const courseTopics = courseMaps.topicsByCourse.get(course.id) ?? [];
        const hit =
          course.code.toLocaleLowerCase("tr-TR").includes(q) ||
          course.name.toLocaleLowerCase("tr-TR").includes(q) ||
          course.englishName.toLocaleLowerCase("tr-TR").includes(q) ||
          course.description.toLocaleLowerCase("tr-TR").includes(q) ||
          (course.domain ?? "").toLocaleLowerCase("tr-TR").includes(q) ||
          courseTopics.some((t) =>
            t.title.toLocaleLowerCase("tr-TR").includes(q)
          ) ||
          courseRes.some((r) =>
            r.title.toLocaleLowerCase("tr-TR").includes(q)
          );
        if (!hit) return false;
      }

      return true;
    });
  }, [
    courses,
    courseMaps,
    selectedSemester,
    selectedDomain,
    selectedResourceType,
    searchQuery,
  ]);

  const semesterShelves = useMemo(() => {
    const map = new Map<
      Course["semester"],
      {
        semester: Course["semester"];
        year: Course["year"];
        term: Course["term"];
        label: string;
        items: Course[];
        totalResources: number;
        totalTopics: number;
      }
    >();

    for (const c of filteredCourses) {
      const resCount = (courseMaps.resourcesByCourse.get(c.id) ?? []).length;
      const topicCount = (courseMaps.topicsByCourse.get(c.id) ?? []).length;
      const existing = map.get(c.semester);
      if (existing) {
        existing.items.push(c);
        existing.totalResources += resCount;
        existing.totalTopics += topicCount;
      } else {
        map.set(c.semester, {
          semester: c.semester,
          year: c.year,
          term: c.term,
          label: `${c.year}. Sınıf · ${c.semester}. Yarıyıl (${c.term})`,
          items: [c],
          totalResources: resCount,
          totalTopics: topicCount,
        });
      }
    }

    return Array.from(map.values())
      .sort((a, b) => a.semester - b.semester)
      .map((shelf) => ({
        ...shelf,
        items: [...shelf.items].sort((a, b) =>
          a.code.localeCompare(b.code, "tr-TR")
        ),
      }));
  }, [filteredCourses, courseMaps]);

  const sortedFlatCourses = useMemo(
    () =>
      [...filteredCourses].sort(
        (a, b) =>
          a.semester - b.semester || a.code.localeCompare(b.code, "tr-TR")
      ),
    [filteredCourses]
  );

  const filteredResourcesCount = useMemo(
    () =>
      filteredCourses.reduce(
        (sum, c) => sum + (courseMaps.resourcesByCourse.get(c.id) ?? []).length,
        0
      ),
    [filteredCourses, courseMaps]
  );

  const hasActiveFilters =
    selectedSemester !== "all" ||
    selectedDomain !== "all" ||
    selectedResourceType !== "all" ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedSemester("all");
    setSelectedDomain("all");
    setSelectedResourceType("all");
    setSearchQuery("");
  };

  const completedCount = progress.completedTopicIds.length;
  const overallPct =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  const marqueeItems = useMemo(() => {
    const codes = courses.map((c) => c.code);
    const names = [
      "OMÜ BİLGİSAYAR KAYNAK",
      "3D KİTAPLIK ARŞİVİ",
      "DERS NOTLARI",
      "ÇIKMIŞ SORULAR",
      "KOD ÖRNEKLERİ",
      "PDF STÜDYO",
    ];
    return [...names, ...codes];
  }, [courses]);

  return (
    <div className="bg-transparent">
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        courses={courses}
        topicsCount={topics.length}
        questionsCount={questions.length}
        completedCount={completedCount}
        overallPct={overallPct}
        resourcesCount={resources.length}
      />

      {/* Metadata Marquee */}
      <section className="border-b border-border bg-card/40 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Marquee items={marqueeItems} className="w-full" />
        </div>
      </section>

      {/* Müfredat Kitaplığı */}
      <section
        id="mufredat"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        {/* Bölüm Başlığı */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
          <div>
            <div className="meta-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              MÜFREDAT KİTAPLIĞI // Y01–Y08
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              Ders Ciltleri &amp; Kaynak Rafları
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 meta-mono text-xs text-muted-foreground">
            <span>
              <strong className="text-foreground">{filteredCourses.length}</strong>{" "}
              Ders
            </span>
            <span className="text-metric">/</span>
            <span>
              <strong className="text-foreground">
                {filteredResourcesCount}
              </strong>{" "}
              Kaynak
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>
        </div>

        {/* Yapışkan Stüdyo Kontrol & Filtre Barı */}
        <div className="sticky top-20 z-20 mb-10 rounded-2xl border border-border bg-card/90 p-4 shadow-surface backdrop-blur-md">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
            {/* Anında Arama */}
            <div className="relative lg:col-span-4">
              <Search
                strokeWidth={1.75}
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-metric"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kod, ders veya kaynak filtrele..."
                aria-label="Ders ve kaynak filtrele"
                className="h-10 w-full rounded-xl border border-border bg-surface-0 pr-9 pl-10 text-xs text-foreground placeholder:text-metric transition-colors focus:border-accent focus:outline-none"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Filtre aramasını temizle"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Domain & Kaynak Türü Seçicileri */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-5">
              <select
                aria-label="Kategoriye göre filtrele"
                value={selectedDomain}
                onChange={(e) =>
                  setSelectedDomain(e.target.value as "all" | CourseDomain)
                }
                className="h-10 w-full cursor-pointer rounded-xl border border-border bg-surface-0 px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm Kategoriler</option>
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {COURSE_DOMAIN_META[d].label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Kaynak türüne göre filtrele"
                value={selectedResourceType}
                onChange={(e) =>
                  setSelectedResourceType(
                    e.target.value as "all" | ResourceType
                  )
                }
                className="h-10 w-full cursor-pointer rounded-xl border border-border bg-surface-0 px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm Kaynak Türleri</option>
                {RESOURCE_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {RESOURCE_TYPE_META[rt].label}
                  </option>
                ))}
              </select>
            </div>

            {/* Görünüm Geçişi (3D Raf / Kompakt İndeks) */}
            <div className="flex items-center justify-end lg:col-span-3">
              <div className="grid w-full grid-cols-2 rounded-xl border border-border bg-surface-0 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("shelf")}
                  className={`relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    viewMode === "shelf"
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {viewMode === "shelf" && (
                    <motion.span
                      layoutId="library-view-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg bg-primary"
                    />
                  )}
                  <Layers strokeWidth={1.75} className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">3D Raf</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("index")}
                  className={`relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    viewMode === "index"
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {viewMode === "index" && (
                    <motion.span
                      layoutId="library-view-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg bg-primary"
                    />
                  )}
                  <List strokeWidth={1.75} className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Kompakt İndeks</span>
                </button>
              </div>
            </div>
          </div>

          {/* Yarıyıl Çipleri (Y1–Y8) */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
            <span className="mr-1 meta-mono text-[10px] font-semibold uppercase tracking-widest text-metric">
              YARIYIL:
            </span>
            <button
              type="button"
              onClick={() => setSelectedSemester("all")}
              className={`h-7 cursor-pointer rounded-md border px-2.5 meta-mono text-[11px] font-semibold transition-colors ${
                selectedSemester === "all"
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-surface-0 text-muted-foreground hover:border-border-strong hover:text-foreground"
              }`}
            >
              Tümü
            </button>
            {SEMESTERS.map((sem) => {
              const active = selectedSemester === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setSelectedSemester(sem)}
                  className={`h-7 cursor-pointer rounded-md border px-2.5 meta-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface-0 text-muted-foreground hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  Y{sem}
                </button>
              );
            })}
          </div>
        </div>

        {/* Raf / İndeks İçeriği */}
        {filteredCourses.length === 0 ? (
          <EmptyState
            title="Eşleşen Ders Cildi Bulunamadı"
            description="Seçili yarıyıl, kategori veya kaynak türü filtresine uygun ders bulunamadı. Filtreleri sıfırlayarak tüm kitaplığı görüntüleyebilirsiniz."
            actionLabel="Tüm Kitaplığı Göster"
            onAction={resetFilters}
          />
        ) : (
          <AnimatePresence mode="wait">
            {viewMode === "shelf" ? (
              <motion.div
                key="shelf-view"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={SPRING_DEFAULT}
                className="space-y-14"
              >
                {semesterShelves.map((shelf) => (
                  <div key={shelf.semester} className="space-y-6">
                    {/* Raf Başlığı */}
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3.5">
                      <div className="flex items-center gap-3">
                        <span className="rounded-md border border-border-strong bg-card px-2.5 py-0.5 meta-mono text-xs font-bold text-accent">
                          Y{String(shelf.semester).padStart(2, "0")}
                        </span>
                        <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                          {shelf.label}
                        </h3>
                      </div>
                      <span className="meta-mono text-xs text-metric">
                        {shelf.items.length} Cilt · {shelf.totalResources}{" "}
                        Kaynak · {shelf.totalTopics} Konu
                      </span>
                    </div>

                    {/* Fiziksel Ciltler Izgarası */}
                    <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {shelf.items.map((course) => {
                        const courseTopics =
                          courseMaps.topicsByCourse.get(course.id) ?? [];
                        const courseQuestions =
                          courseMaps.questionsByCourse.get(course.id) ?? [];
                        const courseResources =
                          courseMaps.resourcesByCourse.get(course.id) ?? [];
                        const doneTopics = courseTopics.filter((t) =>
                          progress.completedTopicIds.includes(t.id)
                        ).length;
                        const pct =
                          courseTopics.length > 0
                            ? Math.round(
                                (doneTopics / courseTopics.length) * 100
                              )
                            : 0;

                        const uniqueCategories = Array.from(
                          new Set([
                            ...(course.sources ?? []).map((s) => s.category),
                            ...courseTopics.flatMap((t) =>
                              (t.sources ?? []).map((s) => s.category)
                            ),
                            ...courseQuestions
                              .map((q) => q.source?.category)
                              .filter((cat): cat is SourceCategory =>
                                Boolean(cat)
                              ),
                          ])
                        ).slice(0, 3);

                        const resourceTypes = Array.from(
                          new Set(
                            courseResources
                              .map((r) => r.resourceType)
                              .filter((rt): rt is ResourceType => Boolean(rt))
                          )
                        );

                        return (
                          <StaggerItem key={course.id}>
                            <CourseCard
                              course={course}
                              topicsCount={courseTopics.length}
                              questionsCount={courseQuestions.length}
                              resourcesCount={courseResources.length}
                              resourceTypes={resourceTypes}
                              progressPct={pct}
                              categories={uniqueCategories}
                              onOpenPdf={setPdfCourse}
                            />
                          </StaggerItem>
                        );
                      })}
                    </StaggerGroup>

                    {/* Fiziksel Raf Tabanı (Shelf Ledge) */}
                    <div aria-hidden="true" className="shelf-ledge" />
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="index-view"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={SPRING_DEFAULT}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-surface"
              >
                {/* İndeks Tablo Başlığı */}
                <div className="hidden grid-cols-[110px_1.6fr_130px_180px_90px_140px] items-center gap-4 border-b border-border bg-surface-2/60 px-5 py-3 meta-mono text-[10.5px] font-semibold uppercase tracking-widest text-metric lg:grid">
                  <span>KOD</span>
                  <span>DERS / KATEGORİ</span>
                  <span>DÖNEM</span>
                  <span>ENVANTER</span>
                  <span>İLERLEME</span>
                  <span className="text-right">İŞLEM</span>
                </div>

                <div className="divide-y divide-border">
                  {sortedFlatCourses.map((course) => {
                    const courseTopics =
                      courseMaps.topicsByCourse.get(course.id) ?? [];
                    const courseQuestions =
                      courseMaps.questionsByCourse.get(course.id) ?? [];
                    const courseResources =
                      courseMaps.resourcesByCourse.get(course.id) ?? [];
                    const doneTopics = courseTopics.filter((t) =>
                      progress.completedTopicIds.includes(t.id)
                    ).length;
                    const pct =
                      courseTopics.length > 0
                        ? Math.round((doneTopics / courseTopics.length) * 100)
                        : 0;

                    return (
                      <div
                        key={course.id}
                        className="group grid grid-cols-1 items-center gap-3 px-5 py-4 transition-colors duration-150 hover:bg-surface-2/40 lg:grid-cols-[110px_1.6fr_130px_180px_90px_140px] lg:gap-4"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-4 w-1 rounded-full"
                            style={{
                              backgroundColor:
                                course.accentColor || "var(--accent)",
                            }}
                          />
                          <span className="meta-mono text-xs font-bold text-accent">
                            {course.code}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <Link
                            href={`/ders/${course.slug}`}
                            className="block truncate font-display text-sm font-semibold text-foreground transition-colors group-hover:text-accent"
                          >
                            {course.name}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 meta-mono text-[11px] text-metric">
                            <span>{course.domain ?? course.type}</span>
                            <span>·</span>
                            <span>{course.ects} AKTS</span>
                          </div>
                        </div>

                        <div className="meta-mono text-xs text-muted-foreground">
                          Y{String(course.semester).padStart(2, "0")} ·{" "}
                          {course.term}
                        </div>

                        <div className="meta-mono text-xs text-muted-foreground">
                          <strong className="text-foreground">
                            {courseResources.length}
                          </strong>{" "}
                          Kaynak · {courseTopics.length} Konu ·{" "}
                          {courseQuestions.length} Soru
                        </div>

                        <div className="meta-mono text-xs font-semibold text-foreground">
                          %{pct}
                        </div>

                        <div className="flex items-center justify-start gap-2 lg:justify-end">
                          <button
                            type="button"
                            onClick={() => setPdfCourse(course)}
                            aria-label={`${course.code} PDF indir`}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface-0 px-2.5 meta-mono text-[11px] font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
                          >
                            <Download strokeWidth={1.75} className="h-3 w-3" />
                            <span>PDF</span>
                          </button>
                          <Link
                            href={`/ders/${course.slug}`}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                          >
                            <span>Aç</span>
                            <ArrowRight
                              strokeWidth={1.75}
                              className="h-3.5 w-3.5"
                            />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </section>

      <BentoShowcase
        completedCount={completedCount}
        topicsCount={topics.length}
        overallPct={overallPct}
      />

      {/* Source Citation Architecture */}
      <section className="bg-transparent py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="surface-tactile grid grid-cols-1 gap-10 rounded-2xl p-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-5">
              <span className="meta-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                Kaynak Atıf Mimarisi
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
                Şeffaf Kaynakça ile Doğrulanmış Bilgi.
              </h2>
              <p className="mt-3 max-w-[45ch] text-sm leading-relaxed text-muted-foreground">
                Her konu anlatımı, ders notu ve soru; açık üniversite
                dersleri, standart literatür ve öğrenci katkıları referans
                gösterilerek sunulur.
              </p>
            </div>
            <div className="divide-y divide-border border-y border-border lg:col-span-7">
              {(Object.keys(SOURCE_CATEGORY_META) as SourceCategory[]).map(
                (cat, idx) => {
                  const meta = SOURCE_CATEGORY_META[cat];
                  return (
                    <div
                      key={cat}
                      className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        <span className="meta-mono text-xs text-metric">
                          0{idx + 1}
                        </span>
                        <SourceBadge category={cat} />
                      </div>
                      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                        {meta.description}
                      </p>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </section>

      {pdfCourse && (
        <PdfExportModal
          open={Boolean(pdfCourse)}
          onClose={() => setPdfCourse(null)}
          course={pdfCourse}
          topics={courseMaps.topicsByCourse.get(pdfCourse.id) ?? []}
          questions={courseMaps.questionsByCourse.get(pdfCourse.id) ?? []}
          initialScope="full"
        />
      )}
    </div>
  );
}
