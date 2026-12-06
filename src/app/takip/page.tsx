"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Cloud,
  HardDrive,
  RotateCcw,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/EmptyState";

export default function StudyProgressPage() {
  const { courses, topics, questions, progress, syncStatus, resetProgress } =
    useStudy();
  const { user } = useAuth();

  const totalTopics = topics.length;
  const completedCount = progress.completedTopicIds.length;
  const overallPct =
    totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  const solvedEntries = Object.values(progress.solvedQuestionResults);
  const solvedCorrect = solvedEntries.filter((r) => r.isCorrect).length;

  const bookmarkedTopics = topics.filter((t) =>
    progress.bookmarkedTopicIds.includes(t.id)
  );
  const bookmarkedQuestions = questions.filter((q) =>
    progress.bookmarkedQuestionIds.includes(q.id)
  );

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              <BarChart3 strokeWidth={1.75} className="h-4 w-4" />
              <span>KİŞİSEL ÇALIŞMA PANELİ</span>
            </div>
            <h1 className="mt-2 text-3xl font-syne font-bold tracking-[-0.04em] text-white sm:text-4xl">
              İlerleme, Yer İmleri ve Sınav Geçmişi
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 text-xs font-medium text-white">
              {syncStatus === "synced" && user && !user.isDemo ? (
                <>
                  <Cloud strokeWidth={1.75} className="h-4 w-4 text-accent" />
                  <span>Firebase Bulut Senkronize</span>
                </>
              ) : (
                <>
                  <HardDrive strokeWidth={1.75} className="h-4 w-4 text-muted-foreground" />
                  <span>Yerel Tarayıcı Kaydı</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3 text-xs font-semibold text-accent transition-colors duration-200 hover:bg-accent/20 active:scale-[0.97]"
            >
              <RotateCcw strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Sıfırla</span>
            </button>
          </div>
        </div>

        {/* 4-Metric Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Müfredat Tamamlama",
              value: `%${overallPct}`,
              sub: `${completedCount} / ${totalTopics} konu tamamlandı`,
              accent: true,
            },
            {
              label: "Çözülen Sorular",
              value: `${solvedEntries.length}`,
              sub: `${solvedCorrect} doğru cevap`,
              accent: false,
            },
            {
              label: "Yer İmli İçerik",
              value: `${bookmarkedTopics.length + bookmarkedQuestions.length}`,
              sub: `${bookmarkedTopics.length} konu · ${bookmarkedQuestions.length} soru`,
              accent: false,
            },
            {
              label: "Tamamlanan Denemeler",
              value: `${progress.quizHistory.length}`,
              sub: "Kayıtlı sınav oturumu",
              accent: false,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-surface"
            >
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </div>
              <div
                className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                  stat.accent ? "text-accent" : "text-white"
                }`}
              >
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Year Breakdown & Quiz History */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Sınıflara Göre İlerleme
            </h2>
            <div className="mt-4 divide-y divide-white/10 border-t border-b border-white/10">
              {([1, 2, 3, 4] as const).map((yr) => {
                const yrCourses = courses.filter((c) => c.year === yr);
                const yrTopics = topics.filter((t) =>
                  yrCourses.some((c) => c.id === t.courseId)
                );
                const yrDone = yrTopics.filter((t) =>
                  progress.completedTopicIds.includes(t.id)
                ).length;
                const yrPct =
                  yrTopics.length > 0
                    ? Math.round((yrDone / yrTopics.length) * 100)
                    : 0;
                const ratio = Math.min(1, Math.max(0, yrPct / 100));
                return (
                  <div key={yr} className="py-4">
                    <div className="mb-2 flex items-center justify-between text-xs font-medium">
                      <span className="text-white">
                        {yr}. Sınıf Dersleri ({yrCourses.length} ders)
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          yrPct === 100
                            ? "text-emerald-400"
                            : "text-accent"
                        }`}
                      >
                        {yrDone}/{yrTopics.length} (%{yrPct})
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full origin-left rounded-full transition-transform duration-500 bg-accent`}
                        style={{ transform: `scaleX(${ratio})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Deneme Sınavı Geçmişi
            </h2>
            {progress.quizHistory.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="Henüz Deneme Geçmişi Yok"
                  description="Soru bankasından interaktif deneme başlatarak skorlarınızı burada takip edebilirsiniz."
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-white/10 border-t border-b border-white/10">
                {progress.quizHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Award strokeWidth={1.75} className="h-5 w-5 shrink-0 text-accent" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {item.title}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {new Date(item.date).toLocaleString("tr-TR")}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-white">
                      {item.score}/{item.total}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bookmarked Topics & Questions */}
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
              <Bookmark strokeWidth={1.75} className="h-4.5 w-4.5 text-accent" />
              <span>Yer İmli Konular ({bookmarkedTopics.length})</span>
            </h2>
            {bookmarkedTopics.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Henüz yer imine eklediğiniz bir konu yok.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-white/10 border-t border-b border-white/10">
                {bookmarkedTopics.map((t) => {
                  const c = courses.find((item) => item.id === t.courseId);
                  return (
                    <Link
                      key={t.id}
                      href={`/ders/${c?.slug || t.courseId}?konu=${t.id}`}
                      className="flex min-h-11 items-center justify-between gap-2 py-2.5 text-xs font-medium text-white transition-colors duration-200 hover:text-accent"
                    >
                      <span className="min-w-0 truncate">
                        <strong className="mr-2 font-mono text-accent">
                          {c?.code}
                        </strong>
                        {t.title}
                      </span>
                      <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
              <Bookmark strokeWidth={1.75} className="h-4.5 w-4.5 text-accent" />
              <span>Yer İmli Sorular ({bookmarkedQuestions.length})</span>
            </h2>
            {bookmarkedQuestions.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Henüz yer imine eklediğiniz bir soru yok.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-white/10 border-t border-b border-white/10">
                {bookmarkedQuestions.map((q) => {
                  const c = courses.find((item) => item.id === q.courseId);
                  return (
                    <Link
                      key={q.id}
                      href={`/ders/${c?.slug || q.courseId}?sekme=sorular`}
                      className="block py-3 text-xs transition-colors duration-200 hover:text-accent"
                    >
                      <span className="mr-2 font-mono font-bold text-accent">
                        {c?.code}
                      </span>
                      <span className="text-muted-foreground">
                        {q.promptMarkdown.replace(/[`$#*]/g, "").slice(0, 100)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
