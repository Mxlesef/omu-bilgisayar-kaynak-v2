"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { gsap } from "gsap";
import { useStudy } from "@/context/StudyContext";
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
import { InteractiveQuestionCard } from "@/components/InteractiveQuestionCard";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { PdfExportModal } from "@/components/PdfExportModal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function QuestionsPage() {
  const { courses, questions, topics, addQuizHistory } = useStudy();
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">(
    "all"
  );
  const [examFilter, setExamFilter] = useState<ExamType | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<SourceCategory | "all">(
    "all"
  );
  const [sortOrder, setSortOrder] = useState<DifficultySort>("default");

  const [quizActive, setQuizActive] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [pdfOpen, setPdfOpen] = useState(false);

  const filteredQuestions = useMemo(() => {
    const filtered = questions.filter((q) => {
      if (courseFilter !== "all" && q.courseId !== courseFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter)
        return false;
      if (examFilter !== "all" && q.examType !== examFilter) return false;
      if (sourceFilter !== "all" && q.source.category !== sourceFilter)
        return false;
      return true;
    });

    if (sortOrder === "easy-to-hard") {
      return [...filtered].sort(
        (a, b) =>
          (DIFFICULTY_ORDER[a.difficulty] ?? 0) -
          (DIFFICULTY_ORDER[b.difficulty] ?? 0)
      );
    }

    if (sortOrder === "hard-to-easy") {
      return [...filtered].sort(
        (a, b) =>
          (DIFFICULTY_ORDER[b.difficulty] ?? 0) -
          (DIFFICULTY_ORDER[a.difficulty] ?? 0)
      );
    }

    return filtered;
  }, [questions, courseFilter, difficultyFilter, examFilter, sourceFilter, sortOrder]);

  const quizQuestions = useMemo(
    () =>
      filteredQuestions
        .filter((q) => q.type === "coktan-secmeli" && q.options?.length)
        .slice(0, 12),
    [filteredQuestions]
  );

  const startQuiz = () => {
    if (quizQuestions.length === 0) return;
    setQuizAnswers({});
    setQuizFinished(false);
    setQuizActive(true);
  };

  const finishQuiz = () => {
    const correctIds: string[] = [];
    const wrongIds: string[] = [];
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctOption) {
        correctIds.push(q.id);
      } else {
        wrongIds.push(q.id);
      }
    });
    const selectedCourse = courses.find((c) => c.id === courseFilter);
    addQuizHistory({
      id: `quiz-${Date.now()}`,
      courseId: courseFilter === "all" ? undefined : courseFilter,
      courseCode: selectedCourse?.code || "KARMA",
      title: selectedCourse
        ? `${selectedCourse.code} Deneme Sınavı`
        : "Karma Bilgisayar Mühendisliği Denemesi",
      date: new Date().toISOString(),
      score: correctIds.length,
      total: quizQuestions.length,
      correctIds,
      wrongIds,
    });
    setQuizFinished(true);
  };

  const selectedCourseObj =
    courses.find((c) => c.id === courseFilter) || courses[0];

  const quizScore = quizQuestions.filter(
    (q) => quizAnswers[q.id] === q.correctOption
  ).length;

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              <ClipboardCheck strokeWidth={1.75} className="h-4 w-4" />
              <span>OMÜ BİL-CENG // SORU ARŞİVİ</span>
            </div>
            <h1 className="mt-2 text-3xl font-syne font-bold tracking-[-0.04em] text-white sm:text-4xl">
              Soru Bankası &amp; İnteraktif Deneme Modu
            </h1>
            <p className="mt-1.5 max-w-[65ch] text-sm text-muted-foreground">
              Çıkmış vize/final soruları, MIT OCW problem setleri ve ders kitabı
              alıştırmalarını filtreleyin, çözün veya sınav kağıdı PDF&apos;i
              indirin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPdfOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/10 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              <Download strokeWidth={1.75} className="h-4 w-4" />
              <span>Filtreli Soru PDF İndir</span>
            </button>

            {!quizActive ? (
              <button
                type="button"
                onClick={startQuiz}
                disabled={quizQuestions.length === 0}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:opacity-50"
              >
                <Play strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>
                  Deneme Sınavı Başlat ({quizQuestions.length} Soru)
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setQuizActive(false)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10"
              >
                <RotateCcw strokeWidth={1.75} className="h-4 w-4" />
                <span>Soru Bankasına Dön</span>
              </button>
            )}
          </div>
        </div>

        {!quizActive && (
          <div className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-surface sm:grid-cols-2 lg:grid-cols-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="q-course"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Ders
              </label>
              <select
                id="q-course"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm Dersler ({questions.length})</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="q-diff"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Zorluk
              </label>
              <select
                id="q-diff"
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as Difficulty | "all")
                }
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm Seviyeler</option>
                {Object.entries(DIFFICULTY_META).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="q-exam"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Sınav Türü
              </label>
              <select
                id="q-exam"
                value={examFilter}
                onChange={(e) =>
                  setExamFilter(e.target.value as ExamType | "all")
                }
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
              >
                <option value="all">Tümü</option>
                {Object.entries(EXAM_TYPE_META).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="q-src"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Kaynak Türü
              </label>
              <select
                id="q-src"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as SourceCategory | "all")
                }
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm Kaynaklar</option>
                {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="q-sort"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground"
              >
                Sıralama
              </label>
              <select
                id="q-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as DifficultySort)}
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white focus:border-accent focus:outline-none"
              >
                {DIFFICULTY_SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Active Quiz Mode */}
        {quizActive ? (
          <div className="mt-6 space-y-6">
            {quizFinished && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-black">
                      <Trophy strokeWidth={1.75} className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-syne font-bold tracking-[-0.04em] text-white">
                        Deneme Tamamlandı
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Skor:{" "}
                        <strong className="font-mono tabular-nums text-white">
                          {quizScore} / {quizQuestions.length}
                        </strong>{" "}
                        (%
                        {Math.round((quizScore / quizQuestions.length) * 100)} Başarı)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-black hover:bg-white/90"
                  >
                    <RotateCcw strokeWidth={1.75} className="h-4 w-4" />
                    <span>Tekrar Çöz</span>
                  </button>
                </div>
              </div>
            )}

            {quizQuestions.map((q, idx) => {
              const c = courses.find((item) => item.id === q.courseId);
              const picked = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
                >
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold tabular-nums text-accent">
                      {c?.code} · Deneme Sorusu {idx + 1} /{" "}
                      {quizQuestions.length}
                    </span>
                    <span className="text-muted-foreground">{q.source.title}</span>
                  </div>
                  <MarkdownRenderer content={q.promptMarkdown} />
                  <div className="mt-4 space-y-2">
                    {q.options?.map((opt) => {
                      const isSelected = picked === opt.label;
                      const isRight = opt.label === q.correctOption;
                      let cls =
                        "border-border/50 bg-white/3 hover:border-white/20 hover:bg-white/10";
                      if (!quizFinished && isSelected) {
                        cls = "border-accent bg-accent/10";
                      } else if (quizFinished) {
                        if (isRight) {
                          cls =
                            "border-emerald-500/45 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200";
                        } else if (isSelected && !isRight) {
                          cls = "border-accent bg-accent/10 text-accent";
                        }
                      }

                      return (
                        <button
                          key={opt.label}
                          type="button"
                          disabled={quizFinished}
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt.label,
                            }))
                          }
                          className={`flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors duration-200 ${cls}`}
                        >
                          <span>
                            <strong className="mr-2 font-mono">
                              {opt.label})
                            </strong>
                            {opt.text}
                          </span>
                          {quizFinished && isRight && (
                            <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                          )}
                          {quizFinished && isSelected && !isRight && (
                            <XCircle strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizFinished && (
                    <div className="mt-4 rounded-xl border border-white/10 bg-white/3 p-4 text-xs">
                      <strong className="font-mono text-accent">
                        Çözüm ({q.correctOption}):
                      </strong>
                      <MarkdownRenderer content={q.explanationMarkdown} />
                    </div>
                  )}
                </div>
              );
            })}

            {!quizFinished && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={finishQuiz}
                  className="h-11 cursor-pointer rounded-xl bg-accent px-6 text-sm font-bold text-black hover:opacity-90 active:scale-[0.97]"
                >
                  Denemeyi Bitir ({Object.keys(quizAnswers).length}/
                  {quizQuestions.length} İşaretlendi)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
              Toplam <strong className="text-white">{filteredQuestions.length}</strong> soru listeleniyor
            </div>
            {filteredQuestions.length === 0 ? (
              <EmptyState
                title="Soru Bulunamadı"
                description="Seçili filtrelere uygun soru bulunamadı."
                actionLabel="Filtreleri Temizle"
                onAction={() => {
                  setCourseFilter("all");
                  setDifficultyFilter("all");
                  setExamFilter("all");
                  setSourceFilter("all");
                  setSortOrder("default");
                }}
              />
            ) : (
              filteredQuestions.map((q, idx) => {
                const c = courses.find((item) => item.id === q.courseId);
                return (
                  <InteractiveQuestionCard
                    key={q.id}
                    question={q}
                    index={idx}
                    courseCode={c?.code}
                  />
                );
              })
            )}
          </div>
        )}

        {selectedCourseObj && (
          <PdfExportModal
            key={`qs-pdf-${selectedCourseObj.id}-${pdfOpen}`}
            open={pdfOpen}
            onClose={() => setPdfOpen(false)}
            course={selectedCourseObj}
            topics={topics.filter((t) => t.courseId === selectedCourseObj.id)}
            questions={filteredQuestions}
            initialScope="questions"
          />
        )}
      </div>
    </div>
  );
}
