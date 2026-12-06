"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Download,
  Flag,
  Link2,
  List,
  MessageSquare,
  PlusCircle,
  Printer,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { useCommunity } from "@/context/CommunityContext";
import {
  detectResourceProvider,
  isSafeHttpsUrl,
  RESOURCE_PROVIDER_META,
  validateSafeHttpsUrl,
} from "@/lib/resource-links";
import {
  DIFFICULTY_META,
  DIFFICULTY_ORDER,
  DIFFICULTY_SORT_OPTIONS,
  EXAM_TYPE_META,
  SOURCE_CATEGORY_META,
  type Difficulty,
  type DifficultySort,
  type ExamType,
  type SourceCategory,
} from "@/types/curriculum";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { MarkdownToolbar } from "@/components/MarkdownToolbar";
import { SourceBadge } from "@/components/SourceBadge";
import { InteractiveQuestionCard } from "@/components/InteractiveQuestionCard";
import { PdfExportModal, type PdfScope } from "@/components/PdfExportModal";
import { CurriculumSidebar } from "@/components/CurriculumSidebar";
import { NoteCard } from "@/components/NoteCard";
import { CourseDiscussionPanel } from "@/components/CourseDiscussionPanel";
import { ContributionGateBanner } from "@/components/ContributionGateBanner";
import {
  ReportModal,
  type ReportTargetPayload,
} from "@/components/ReportModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { NoteCardSkeleton } from "@/components/ui/SkeletonLoaders";

type CourseTab = "notlar" | "kaynaklar" | "tartisma";

function parseInitialTab(param: string | null): CourseTab {
  if (param === "sorular" || param === "kaynaklar") return "kaynaklar";
  if (param === "tartisma") return "tartisma";
  return "notlar";
}

function CourseDetailInner() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const initialTab = parseInitialTab(searchParams.get("sekme"));
  const initialTopicParam = searchParams.get("konu");

  const {
    courses,
    topics,
    questions,
    resources,
    progress,
    toggleTopicCompleted,
    toggleTopicBookmark,
  } = useStudy();
  const { notes, discussions, loading: communityLoading, addNote } =
    useCommunity();

  const course = useMemo(
    () =>
      courses.find((c) => c.slug === params.slug || c.id === params.slug),
    [courses, params.slug]
  );

  const courseTopics = useMemo(
    () =>
      course
        ? topics
            .filter((t) => t.courseId === course.id)
            .sort((a, b) => a.order - b.order)
        : [],
    [course, topics]
  );

  const courseQuestions = useMemo(
    () => (course ? questions.filter((q) => q.courseId === course.id) : []),
    [course, questions]
  );

  const courseResources = useMemo(
    () => (course ? resources.filter((r) => r.courseId === course.id) : []),
    [course, resources]
  );

  const [activeTab, setActiveTab] = useState<CourseTab>(initialTab);
  const [topicSelection, setTopicSelection] = useState<{
    slug: string;
    param: string | null;
    id: string | null;
  }>({
    slug: params.slug,
    param: initialTopicParam,
    id: initialTopicParam,
  });
  const selectedTopicId =
    topicSelection.slug === params.slug &&
    topicSelection.param === initialTopicParam
      ? topicSelection.id
      : initialTopicParam;
  const setSelectedTopicId = (id: string | null) => {
    setTopicSelection({
      slug: params.slug,
      param: initialTopicParam,
      id,
    });
  };
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTargetPayload | null>(
    null
  );
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteResourceUrl, setNoteResourceUrl] = useState("");
  const [notePreview, setNotePreview] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSaving, setNoteSaving] = useState(false);
  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [topicSourceFilter, setTopicSourceFilter] = useState<
    SourceCategory | "all"
  >("all");
  const [qDifficulty, setQDifficulty] = useState<Difficulty | "all">("all");
  const [qExamType, setQExamType] = useState<ExamType | "all">("all");
  const [qSource, setQSource] = useState<SourceCategory | "all">("all");
  const [qSort, setQSort] = useState<DifficultySort>("default");

  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfScope, setPdfScope] = useState<PdfScope>("full");
  const [pdfTopicId, setPdfTopicId] = useState<string | undefined>(undefined);

  const filteredTopics = useMemo(
    () =>
      courseTopics.filter(
        (t) =>
          topicSourceFilter === "all" ||
          t.sources.some((s) => s.category === topicSourceFilter)
      ),
    [courseTopics, topicSourceFilter]
  );

  const activeTopic =
    filteredTopics.find((t) => t.id === selectedTopicId) ||
    filteredTopics[0] ||
    null;

  const activeContentMarkdown = activeTopic?.contentMarkdown ?? "";
  const activeHeadings = useMemo(() => {
    if (!activeContentMarkdown) return [];
    const lines = activeContentMarkdown.split("\n");
    return lines
      .filter((l) => l.startsWith("## "))
      .map((l) => {
        const title = l.replace(/^##\s+/, "").trim();
        const id = title
          .toLocaleLowerCase("tr-TR")
          .replace(/ğ/g, "g")
          .replace(/ü/g, "u")
          .replace(/ş/g, "s")
          .replace(/ı/g, "i")
          .replace(/ö/g, "o")
          .replace(/ç/g, "c")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        return { title, id };
      });
  }, [activeContentMarkdown]);

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-syne font-bold tracking-[-0.04em] text-white">
          Ders Bulunamadı
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Aradığınız ders kodu müfredat listesinde yer almıyor.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
        >
          <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
          <span>Müfredata Dön</span>
        </Link>
      </div>
    );
  }

  const activeTopicIndex = activeTopic
    ? filteredTopics.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic =
    activeTopicIndex > 0 ? filteredTopics[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < filteredTopics.length - 1
      ? filteredTopics[activeTopicIndex + 1]
      : null;

  const filteredQuestions = courseQuestions
    .filter((q) => {
      if (qDifficulty !== "all" && q.difficulty !== qDifficulty) return false;
      if (qExamType !== "all" && q.examType !== qExamType) return false;
      if (qSource !== "all" && q.source.category !== qSource) return false;
      return true;
    })
    .sort((a, b) => {
      if (qSort === "easy-to-hard") {
        return (
          (DIFFICULTY_ORDER[a.difficulty] ?? 0) -
          (DIFFICULTY_ORDER[b.difficulty] ?? 0)
        );
      }
      if (qSort === "hard-to-easy") {
        return (
          (DIFFICULTY_ORDER[b.difficulty] ?? 0) -
          (DIFFICULTY_ORDER[a.difficulty] ?? 0)
        );
      }
      return 0;
    });

  const doneCount = courseTopics.filter((t) =>
    progress.completedTopicIds.includes(t.id)
  ).length;
  const pct =
    courseTopics.length > 0 ? Math.round((doneCount / courseTopics.length) * 100) : 0;
  const progressRatio = Math.min(1, Math.max(0, pct / 100));

  const openPdfStudio = (scope: PdfScope, topicId?: string) => {
    setPdfScope(scope);
    setPdfTopicId(topicId);
    setPdfOpen(true);
  };

  const courseNotes = notes.filter(
    (n) => n.courseId === course.id && !n.isHidden
  );
  const courseDiscussions = discussions.filter(
    (d) => d.courseId === course.id && !d.isHidden
  );

  const handleSaveStudentNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    setNoteError(null);

    let validatedUrl: string | undefined;
    if (noteResourceUrl.trim()) {
      const check = validateSafeHttpsUrl(noteResourceUrl);
      if (!check.valid) {
        setNoteError(check.error);
        return;
      }
      validatedUrl = check.normalizedUrl;
    }

    setNoteSaving(true);
    try {
      await addNote({
        courseId: course.id,
        courseCode: course.code,
        title: noteTitle.trim(),
        content: noteBody.trim(),
        ...(validatedUrl ? { resourceUrl: validatedUrl } : {}),
      });
      setNoteTitle("");
      setNoteBody("");
      setNoteResourceUrl("");
      setNotePreview(false);
      setShowNoteForm(false);
    } catch (err) {
      setNoteError(
        err instanceof Error ? err.message : "Not kaydedilirken bir hata oluştu."
      );
    } finally {
      setNoteSaving(false);
    }
  };

  const liveNoteUrlCheck = noteResourceUrl.trim()
    ? validateSafeHttpsUrl(noteResourceUrl)
    : null;

  return (
    <div className="bg-background pb-24 min-h-screen">
      <section className="border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 font-mono text-xs font-medium text-muted-foreground transition-colors duration-200 hover:text-white"
            >
              <ArrowLeft strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>TÜM MÜFREDATA DÖN</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border/60 bg-white/5 px-3 font-mono text-xs font-semibold text-white hover:border-white/20 lg:hidden transition-colors"
            >
              <List strokeWidth={1.75} className="h-4 w-4" />
              <span>1.–4. Sınıf Ders Listesi</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-xs font-bold text-accent">
                  {course.code}
                </span>
                <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-muted-foreground">
                  {course.year}. Sınıf · {course.semester}. Yarıyıl ({course.term})
                </span>
                <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-muted-foreground">
                  {course.ects} AKTS · {course.type}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-syne font-bold tracking-[-0.04em] text-white sm:text-4xl">
                {course.name}
              </h1>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {course.englishName}
              </p>
              <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </p>

              {course.prerequisites.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono font-semibold uppercase tracking-wider">
                    Önkoşullar:
                  </span>
                  {course.prerequisites.map((pre) => (
                    <span
                      key={pre}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-white"
                    >
                      {pre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Progress & Export Panel */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-surface lg:col-span-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Ders İlerlemesi
                </span>
                <span className={`font-mono text-sm font-semibold tabular-nums text-white`}>
                  {doneCount}/{courseTopics.length} (%{pct})
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full origin-left rounded-full transition-transform duration-500 bg-accent`}
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => openPdfStudio("full")}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                >
                  <Download strokeWidth={1.75} className="h-4 w-4" />
                  <span>Tam Ders Paketi PDF İndir</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openPdfStudio("topics")}
                    className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-white transition-colors duration-200 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                  >
                    <Printer strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>Konu PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPdfStudio("questions")}
                    className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-white transition-colors duration-200 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                  >
                    <ClipboardCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>Soru PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Tab Switcher */}
          <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {[
              {
                id: "notlar" as const,
                label: `Ders Notları (${courseTopics.length + courseNotes.length})`,
                icon: BookOpen,
              },
              {
                id: "kaynaklar" as const,
                label: `Çıkmış Sorular / Kaynaklar (${
                  courseQuestions.length + courseResources.length
                })`,
                icon: ClipboardCheck,
              },
              {
                id: "tartisma" as const,
                label: `Tartışma / Soru-Cevap (${courseDiscussions.length})`,
                icon: MessageSquare,
              },
            ].map((tabItem) => {
              const Icon = tabItem.icon;
              const active = activeTab === tabItem.id;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setActiveTab(tabItem.id)}
                  className={`relative isolate inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                    active
                      ? "bg-white text-black"
                      : "text-muted-foreground hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "course-tab-pill"
                      }
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="absolute inset-0 z-0 rounded-xl bg-white"
                    />
                  )}
                  <Icon strokeWidth={1.75} className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tabItem.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[256px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CurriculumSidebar
              activeSlug={course.slug}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />
          </aside>

          <div className="min-w-0">

            {activeTab === "notlar" && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-surface">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Resmi Konu Bölümleri ({filteredTopics.length})
                    </h2>
                    <select
                      aria-label="Konu kaynağına göre filtrele"
                      value={topicSourceFilter}
                      onChange={(e) =>
                        setTopicSourceFilter(
                          e.target.value as SourceCategory | "all"
                        )
                      }
                      className="h-9 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] text-white focus:border-accent focus:outline-none"
                    >
                      <option value="all">Tüm Kaynaklar</option>
                      {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                        <option key={k} value={k}>
                          {m.shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredTopics.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Bu kaynak filtresinde konu yok.
                    </p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {filteredTopics.map((t, i) => {
                        const isActive = activeTopic?.id === t.id;
                        const isDone = progress.completedTopicIds.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTopicId(t.id)}
                            className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 ${
                              isActive
                                ? "border-accent/35 bg-accent/10 text-white"
                                : "border-white/10 bg-white/5 hover:border-white/20"
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2
                                strokeWidth={1.75}
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                              />
                            ) : (
                              <Circle
                                strokeWidth={1.75}
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  isActive ? "text-accent" : "text-muted-foreground"
                                }`}
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] font-semibold tabular-nums text-muted-foreground">
                                Bölüm {i + 1} · {t.estimatedMinutes} dk
                              </div>
                              <div
                                className={`line-clamp-2 text-xs font-semibold leading-snug ${
                                  isActive ? "text-white" : "text-foreground"
                                }`}
                              >
                                {t.title}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {activeTopic ? (
                  <article className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface sm:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                            DIFFICULTY_META[activeTopic.difficulty].badgeClass
                          }`}
                        >
                          {DIFFICULTY_META[activeTopic.difficulty].label}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted-foreground">
                          <Clock strokeWidth={1.75} className="h-3.5 w-3.5" />
                          {activeTopic.estimatedMinutes} dk
                        </span>
                        {activeTopic.sources.map((src) => (
                          <SourceBadge
                            key={src.id}
                            category={src.category}
                            label={src.title}
                            compact
                          />
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleTopicBookmark(activeTopic.id)}
                          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200 active:scale-[0.98] ${
                            progress.bookmarkedTopicIds.includes(activeTopic.id)
                              ? "border-accent/35 bg-accent/10 text-accent"
                              : "border-white/10 text-white hover:bg-white/10"
                          }`}
                        >
                          <Bookmark
                            strokeWidth={1.75}
                            className={`h-3.5 w-3.5 ${
                              progress.bookmarkedTopicIds.includes(activeTopic.id)
                                ? "fill-current"
                                : ""
                            }`}
                          />
                          <span>Yer İmi</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleTopicCompleted(activeTopic.id)}
                          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors duration-200 active:scale-[0.98] ${
                            progress.completedTopicIds.includes(activeTopic.id)
                              ? "bg-emerald-500 text-black dark:bg-emerald-400"
                              : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                          }`}
                        >
                          <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                          <span>
                            {progress.completedTopicIds.includes(activeTopic.id)
                              ? "Tamamlandı"
                              : "Tamamlandı İşaretle"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openPdfStudio("topics", activeTopic.id)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98]"
                        >
                          <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
                          <span>Bu Konuyu PDF İndir</span>
                        </button>
                      </div>
                    </div>

                    <div className="max-w-[70ch]">
                      <h2 className="mt-7 text-2xl font-syne font-bold tracking-[-0.04em] text-white sm:text-3xl">
                        {activeTopic.title}
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
                        {activeTopic.summary}
                      </p>
                    </div>

                    {activeTopic.keyFormulas && activeTopic.keyFormulas.length > 0 && (
                      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
                        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                          Temel Formüller &amp; Özdeşlikler
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {activeTopic.keyFormulas.map((formula, idx) => (
                            <div
                              key={idx}
                              className="overflow-x-auto rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-sm"
                            >
                              <MarkdownRenderer content={`$$${formula}$$`} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeHeadings.length > 0 && (
                      <nav
                        aria-label="Bölüm içi hızlı geçiş"
                        className="mt-5 rounded-xl border border-white/10 bg-white/3 p-3.5"
                      >
                        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                          Bölüm İçi Hızlı Geçiş
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeHeadings.map((h) => (
                            <a
                              key={h.id}
                              href={`#${h.id}`}
                              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-white/10 bg-white/3 px-2.5 text-xs font-medium text-white transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                            >
                              {h.title}
                            </a>
                          ))}
                        </div>
                      </nav>
                    )}

                    <div className="mt-7 max-w-[72ch]">
                      <MarkdownRenderer content={activeTopic.contentMarkdown} />
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                      {prevTopic ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTopicId(prevTopic.id);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-left text-xs font-medium text-white transition-colors duration-200 hover:bg-white/10"
                        >
                          <ArrowLeft strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">Önceki: {prevTopic.title}</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleTopicCompleted(activeTopic.id)}
                          className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors duration-200 active:scale-[0.98] ${
                            progress.completedTopicIds.includes(activeTopic.id)
                              ? "bg-emerald-500 text-black dark:bg-emerald-400"
                              : "border border-white/10 bg-white/5 text-white"
                          }`}
                        >
                          <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
                          <span>
                            {progress.completedTopicIds.includes(activeTopic.id)
                              ? "Tamamlandı"
                              : "Tamamlandı İşaretle"}
                          </span>
                        </button>

                        {nextTopic && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTopicId(nextTopic.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98]"
                          >
                            <span>Sonraki: {nextTopic.title}</span>
                            <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ) : (
                  <EmptyState
                    title="Henüz Konu Bölümü Yok"
                    description="Bu derse henüz kaynak eklenmemiş, ilk paylaşımı sen yap!"
                  />
                )}

                {/* Community Student Notes Section */}
                <section className="space-y-4 border-t border-white/10 pt-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-accent">
                        Topluluk Paylaşımları
                      </span>
                      <h2 className="mt-1 text-2xl font-syne font-bold tracking-[-0.04em] text-white">
                        Öğrenci Ders Notları ({courseNotes.length})
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNoteForm((p) => !p)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98]"
                    >
                      <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
                      <span>{showNoteForm ? "Formu Kapat" : "Not Paylaş"}</span>
                    </button>
                  </div>

                  {showNoteForm && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-surface">
                      <ContributionGateBanner actionLabel="ders notu ve kaynak linki paylaşmak">
                        <form onSubmit={handleSaveStudentNote} className="space-y-3.5">
                          <input
                            type="text"
                            required
                            maxLength={200}
                            value={noteTitle}
                            onChange={(e) => setNoteTitle(e.target.value)}
                            placeholder="Not başlığı (ör. Vize Öncesi Özet Formüller)..."
                            className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm text-white placeholder-muted-foreground focus:border-accent focus:outline-none"
                          />

                          <div className="space-y-2">
                            <MarkdownToolbar
                              textareaRef={noteTextareaRef}
                              value={noteBody}
                              onChange={setNoteBody}
                              previewMode={notePreview}
                              onTogglePreview={() => setNotePreview((p) => !p)}
                              showPreviewToggle
                            />

                            {notePreview ? (
                              <div className="min-h-[140px] rounded-xl border border-white/10 bg-white/3 p-4 text-sm">
                                {noteBody.trim() ? (
                                  <MarkdownRenderer content={noteBody} />
                                ) : (
                                  <p className="font-mono text-xs text-muted-foreground">
                                    Önizleme için not alanına Markdown veya LaTeX metni yazın.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <textarea
                                ref={noteTextareaRef}
                                rows={6}
                                required
                                maxLength={50000}
                                value={noteBody}
                                onChange={(e) => setNoteBody(e.target.value)}
                                placeholder="Zengin metin / Markdown, kod blokları ve $LaTeX$ formülleriyle ders notunuzu veya özetinizi yazın..."
                                className="w-full rounded-xl border border-white/10 bg-white/5 p-3.5 font-mono text-xs text-white placeholder-muted-foreground focus:border-accent focus:outline-none"
                              />
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label
                                htmlFor="course-note-resource-url"
                                className="text-xs font-medium text-white"
                              >
                                Harici Kaynak Bağlantısı (Opsiyonel — Google Drive, OneDrive, GitHub, Notion)
                              </label>
                              {liveNoteUrlCheck?.valid && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                    RESOURCE_PROVIDER_META[
                                      liveNoteUrlCheck.provider
                                    ].badgeClass
                                  }`}
                                >
                                  <Link2 strokeWidth={1.75} className="h-3 w-3" />
                                  {liveNoteUrlCheck.providerLabel} algılandı
                                </span>
                              )}
                            </div>
                            <input
                              id="course-note-resource-url"
                              type="url"
                              maxLength={2048}
                              value={noteResourceUrl}
                              onChange={(e) => {
                                setNoteResourceUrl(e.target.value);
                                if (noteError) setNoteError(null);
                              }}
                              placeholder="https://drive.google.com/... veya https://github.com/..."
                              className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 font-mono text-xs text-white placeholder-muted-foreground focus:border-accent focus:outline-none"
                            />
                            {liveNoteUrlCheck && !liveNoteUrlCheck.valid && (
                              <p className="text-[11px] font-medium text-accent">
                                {liveNoteUrlCheck.error}
                              </p>
                            )}
                          </div>

                          {noteError && (
                            <div
                              role="alert"
                              className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-white"
                            >
                              {noteError}
                            </div>
                          )}

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowNoteForm(false);
                                setNoteError(null);
                              }}
                              className="h-10 cursor-pointer rounded-xl border border-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/10"
                            >
                              İptal
                            </button>
                            <button
                              type="submit"
                              disabled={noteSaving}
                              className="h-10 cursor-pointer rounded-xl bg-white px-4 text-xs font-bold text-black hover:opacity-90 disabled:opacity-60"
                            >
                              {noteSaving ? "Kaydediliyor..." : "Notu Yayınla"}
                            </button>
                          </div>
                        </form>
                      </ContributionGateBanner>
                    </div>
                  )}

                  {communityLoading ? (
                    <NoteCardSkeleton count={2} />
                  ) : courseNotes.length === 0 ? (
                    <EmptyState
                      title="Henüz Öğrenci Notu Eklenmemiş"
                      description="Bu derse henüz kaynak eklenmemiş, ilk paylaşımı sen yap!"
                      actionLabel={showNoteForm ? undefined : "İlk Notu Paylaş"}
                      onAction={
                        showNoteForm ? undefined : () => setShowNoteForm(true)
                      }
                    />
                  ) : (
                    <div className="space-y-4">
                      {courseNotes.map((n) => (
                        <NoteCard
                          key={n.id}
                          note={n}
                          onReport={setReportTarget}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "kaynaklar" && (
              <div className="space-y-10">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Zorluk filtresi"
                        value={qDifficulty}
                        onChange={(e) =>
                          setQDifficulty(e.target.value as Difficulty | "all")
                        }
                        className="h-10 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
                      >
                        <option value="all">Tüm Zorluklar</option>
                        <option value="kolay">Kolay</option>
                        <option value="orta">Orta</option>
                        <option value="zor">Zor</option>
                      </select>
                      <select
                        aria-label="Sınav türü filtresi"
                        value={qExamType}
                        onChange={(e) =>
                          setQExamType(e.target.value as ExamType | "all")
                        }
                        className="h-10 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
                      >
                        <option value="all">Tüm Sınav Türleri</option>
                        {Object.entries(EXAM_TYPE_META).map(([k, m]) => (
                          <option key={k} value={k}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Soru kaynağı filtresi"
                        value={qSource}
                        onChange={(e) =>
                          setQSource(e.target.value as SourceCategory | "all")
                        }
                        className="h-10 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
                      >
                        <option value="all">Tüm Kaynaklar</option>
                        {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                          <option key={k} value={k}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Sıralama"
                        value={qSort}
                        onChange={(e) =>
                          setQSort(e.target.value as DifficultySort)
                        }
                        className="h-10 cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
                      >
                        {DIFFICULTY_SORT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => openPdfStudio("questions")}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.98]"
                    >
                      <Download strokeWidth={1.75} className="h-4 w-4" />
                      <span>Soru Kağıdı PDF İndir</span>
                    </button>
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <EmptyState
                      title="Soru Bulunamadı"
                      description="Seçili filtrelere uygun soru yok veya bu derse henüz soru eklenmemiş."
                    />
                  ) : (
                    <div className="space-y-4">
                      {filteredQuestions.map((q, idx) => (
                        <InteractiveQuestionCard
                          key={q.id}
                          question={q}
                          index={idx}
                          courseCode={course.code}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
                    <h2 className="text-lg font-semibold tracking-tight text-white">
                      Öğrenme Çıktıları &amp; Referanslar
                    </h2>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                      {course.learningOutcomes.map((lo, idx) => (
                        <li key={idx}>{lo}</li>
                      ))}
                    </ul>

                    <h3 className="mt-8 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Atıf Yapılan Ana Kaynaklar
                    </h3>
                    <div className="mt-3 divide-y divide-white/10 border-t border-b border-white/10">
                      {course.sources.map((src) => (
                        <div key={src.id} className="py-4">
                          <div className="flex items-center justify-between gap-2">
                            <SourceBadge category={src.category} compact />
                            {src.year && (
                              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                                {src.year}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 text-sm font-semibold text-white">
                            {src.title}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {src.author}
                          </div>
                          {src.url && isSafeHttpsUrl(src.url) && (
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                            >
                              <span>Kaynağa Git</span>
                              <ArrowUpRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-semibold tracking-tight text-white">
                        Harici Kaynak Bağlantıları &amp; Ders Materyalleri
                      </h2>
                      <Link
                        href="/katki?sekme=link"
                        className="font-mono text-xs font-semibold text-accent hover:underline"
                      >
                        + KAYNAK LİNKİ EKLE
                      </Link>
                    </div>

                    {courseResources.length === 0 ? (
                      <EmptyState
                        title="Henüz Ek Kaynak Linki Yok"
                        description="Bu derse henüz Google Drive, OneDrive, GitHub veya Notion kaynağı eklenmemiş, ilk paylaşımı sen yap!"
                      />
                    ) : (
                      <div className="divide-y divide-white/10 border-t border-b border-white/10">
                        {courseResources.map((res) => {
                          const provider =
                            res.provider || detectResourceProvider(res.url);
                          const providerMeta = RESOURCE_PROVIDER_META[provider];
                          const validExternalUrl = isSafeHttpsUrl(res.url);
                          return (
                            <div key={res.id} className="py-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <SourceBadge category={res.category} compact />
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${providerMeta.badgeClass}`}
                                  >
                                    {providerMeta.label}
                                  </span>
                                </div>
                                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                                  {res.fileSizeLabel}
                                </span>
                              </div>
                              <h3 className="mt-2 text-sm font-semibold text-white">
                                {res.title}
                              </h3>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {res.description}
                              </p>
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                <span>{res.uploadedBy}</span>
                                <div className="flex items-center gap-3">
                                  {res.url === "#pdf-studio" ? (
                                    <button
                                      type="button"
                                      onClick={() => openPdfStudio("full")}
                                      className="inline-flex cursor-pointer items-center gap-1 font-semibold text-accent hover:underline"
                                    >
                                      <Download strokeWidth={1.75} className="h-3.5 w-3.5" />
                                      <span>Stüdyodan İndir</span>
                                    </button>
                                  ) : validExternalUrl ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setReportTarget({
                                            targetId: res.id,
                                            targetType: "resource",
                                            courseId: course.id,
                                            courseCode: course.code,
                                            targetTitle: res.title,
                                            targetPreview: `${res.description} (${res.url})`.slice(
                                              0,
                                              180
                                            ),
                                            targetAuthorId: res.authorId || "",
                                            targetAuthorName: res.uploadedBy,
                                          })
                                        }
                                        className="inline-flex cursor-pointer items-center gap-1 font-medium text-muted-foreground hover:text-accent"
                                      >
                                        <Flag strokeWidth={1.75} className="h-3 w-3" />
                                        <span>Bildir</span>
                                      </button>
                                      <a
                                        href={res.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                                      >
                                        <ArrowUpRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                                        <span>
                                          Harici Kaynağı Aç ({providerMeta.buttonSuffix})
                                        </span>
                                      </a>
                                    </>
                                  ) : (
                                    <span className="font-mono text-[10px] text-muted-foreground">
                                      Güvenli olmayan URL
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "tartisma" && (
              <CourseDiscussionPanel
                course={course}
                onReport={setReportTarget}
              />
            )}
          </div>
        </div>
      </div>

      <ReportModal
        open={Boolean(reportTarget)}
        target={reportTarget}
        onClose={() => setReportTarget(null)}
      />

      <PdfExportModal
        key={`${course.id}-${pdfScope}-${pdfTopicId || "all"}-${pdfOpen}`}
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        course={course}
        topics={courseTopics}
        questions={courseQuestions}
        initialScope={pdfScope}
        initialTopicId={pdfTopicId}
      />
    </div>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 font-mono text-xs text-muted-foreground">
          Ders yükleniyor...
        </div>
      }
    >
      <CourseDetailInner />
    </Suspense>
  );
}
