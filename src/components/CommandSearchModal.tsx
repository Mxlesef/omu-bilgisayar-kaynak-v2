"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Search,
  X,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearchModal({ open, onClose }: CommandSearchModalProps) {
  const router = useRouter();
  const { courses, topics, questions } = useStudy();
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");

  const handleClose = useCallback(() => {
    setQuery("");
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) handleClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, handleClose]);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    if (!q) {
      return {
        courses: courses.slice(0, 5),
        topics: topics.slice(0, 4),
        questions: [],
      };
    }
    return {
      courses: courses
        .filter(
          (c) =>
            c.code.toLocaleLowerCase("tr-TR").includes(q) ||
            c.name.toLocaleLowerCase("tr-TR").includes(q) ||
            c.description.toLocaleLowerCase("tr-TR").includes(q)
        )
        .slice(0, 6),
      topics: topics
        .filter(
          (t) =>
            t.title.toLocaleLowerCase("tr-TR").includes(q) ||
            t.summary.toLocaleLowerCase("tr-TR").includes(q) ||
            t.tags.some((tag) => tag.toLocaleLowerCase("tr-TR").includes(q))
        )
        .slice(0, 6),
      questions: questions
        .filter(
          (item) =>
            item.promptMarkdown.toLocaleLowerCase("tr-TR").includes(q) ||
            item.source.title.toLocaleLowerCase("tr-TR").includes(q)
        )
        .slice(0, 4),
    };
  }, [query, courses, topics, questions]);

  const navigateTo = (href: string) => {
    handleClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Hızlı arama"
          onClick={handleClose}
        >
          <motion.div
            initial={
              shouldReduceMotion ? undefined : { opacity: 0, y: -12, scale: 0.98 }
            }
            animate={
              shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-border/70 px-4 py-3">
              <Search strokeWidth={1.75} className="h-4.5 w-4.5 text-muted-foreground" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ders kodu (BİL203), konu (AVL, Pipeline, SQL) veya kaynak ara..."
                className="h-9 w-full bg-transparent text-sm text-foreground placeholder-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Aramayı kapat"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-3">
              {results.courses.length === 0 &&
              results.topics.length === 0 &&
              results.questions.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  &ldquo;{query}&rdquo; için eşleşen ders, konu veya soru
                  bulunamadı.
                </div>
              ) : (
                <div className="space-y-4">
                  {results.courses.length > 0 && (
                    <div>
                      <div className="px-2 pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Dersler
                      </div>
                      <div className="divide-y divide-border/50">
                        {results.courses.map((course) => (
                          <button
                            key={course.id}
                            type="button"
                            onClick={() => navigateTo(`/ders/${course.slug}`)}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="shrink-0 rounded-md border border-border/70 bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                                {course.code}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium text-foreground">
                                  {course.name}
                                </div>
                                <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                                  {course.year}. Sınıf • {course.semester}. YY •{" "}
                                  {course.ects} AKTS
                                </div>
                              </div>
                            </div>
                            <ArrowRight strokeWidth={1.75} className="h-4 w-4 shrink-0 text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.topics.length > 0 && (
                    <div>
                      <div className="px-2 pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Konu Anlatımları
                      </div>
                      <div className="divide-y divide-border/50">
                        {results.topics.map((topic) => {
                          const course = courses.find(
                            (c) => c.id === topic.courseId
                          );
                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() =>
                                navigateTo(
                                  `/ders/${course?.slug || topic.courseId}?konu=${topic.id}`
                                )
                              }
                              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <BookOpen strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-medium text-foreground">
                                    {topic.title}
                                  </div>
                                  <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                                    {course?.code} • {topic.estimatedMinutes} dk
                                  </div>
                                </div>
                              </div>
                              <ArrowRight strokeWidth={1.75} className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {results.questions.length > 0 && (
                    <div>
                      <div className="px-2 pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Soru Bankası
                      </div>
                      <div className="divide-y divide-border/50">
                        {results.questions.map((item) => {
                          const course = courses.find(
                            (c) => c.id === item.courseId
                          );
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                navigateTo(
                                  `/ders/${course?.slug || item.courseId}?sekme=sorular`
                                )
                              }
                              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <ClipboardCheck strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                <div className="line-clamp-1 text-sm text-foreground">
                                  <span className="mr-1.5 font-mono text-xs font-semibold text-muted-foreground">
                                    [{course?.code}]
                                  </span>
                                  {item.promptMarkdown
                                    .replace(/[`$#*]/g, "")
                                    .slice(0, 90)}
                                </div>
                              </div>
                              <ArrowRight strokeWidth={1.75} className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border/70 bg-muted/40 px-4 py-2 font-mono text-[11px] text-muted-foreground">
              <span>OMÜ BİL-CENG KOMUT ARAMA</span>
              <span>ESC</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
