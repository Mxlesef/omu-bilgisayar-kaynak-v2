"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  XCircle,
} from "lucide-react";
import {
  DIFFICULTY_META,
  EXAM_TYPE_META,
  type Question,
} from "@/types/curriculum";
import { useStudy } from "@/context/StudyContext";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { SourceBadge } from "./SourceBadge";

interface InteractiveQuestionCardProps {
  question: Question;
  index: number;
  courseCode?: string;
}

export function InteractiveQuestionCard({
  question,
  index,
  courseCode,
}: InteractiveQuestionCardProps) {
  const { progress, toggleQuestionBookmark, recordQuestionAnswer } = useStudy();
  const shouldReduceMotion = useReducedMotion();
  const savedResult = progress.solvedQuestionResults[question.id];
  const [selected, setSelected] = useState<string | null>(
    savedResult?.selected ?? null
  );
  const [showSolution, setShowSolution] = useState(Boolean(savedResult));
  const isBookmarked = progress.bookmarkedQuestionIds.includes(question.id);

  const handleSelectOption = (label: string) => {
    setSelected(label);
    const isCorrect = label === question.correctOption;
    recordQuestionAnswer(question.id, label, isCorrect);
    setShowSolution(true);
  };

  return (
    <article className="rounded-2xl border border-border/70 bg-card p-6 shadow-surface transition-colors duration-150">
      {/* Meta Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border/70 bg-muted px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-foreground">
            {courseCode ? `${courseCode} · ` : ""}Soru {index + 1}
          </span>
          <span
            className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
              DIFFICULTY_META[question.difficulty].badgeClass
            }`}
          >
            {DIFFICULTY_META[question.difficulty].label}
          </span>
          <span className="rounded-md border border-border/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
            {EXAM_TYPE_META[question.examType].label}
          </span>
          <SourceBadge category={question.source.category} compact />
        </div>

        <button
          type="button"
          onClick={() => toggleQuestionBookmark(question.id)}
          aria-label={isBookmarked ? "Yer imini kaldır" : "Soruyu yer imine ekle"}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isBookmarked
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Bookmark
            strokeWidth={1.75}
            className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`}
          />
          <span className="hidden sm:inline">
            {isBookmarked ? "Kaydedildi" : "Kaydet"}
          </span>
        </button>
      </div>

      {/* Prompt */}
      <div className="mb-4 max-w-[68ch]">
        <MarkdownRenderer content={question.promptMarkdown} />
      </div>

      {/* Options */}
      {question.type === "coktan-secmeli" && question.options && (
        <div className="space-y-2">
          {question.options.map((opt) => {
            const isPicked = selected === opt.label;
            const isCorrect = question.correctOption === opt.label;
            const hasAnswered = selected !== null;

            let styleClass =
              "border-border/70 bg-muted/30 text-foreground hover:border-border hover:bg-muted/60";

            if (hasAnswered) {
              if (isCorrect) {
                styleClass =
                  "border-emerald-500/45 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200";
              } else if (isPicked && !isCorrect) {
                styleClass =
                  "border-primary bg-primary/10 text-primary";
              } else {
                styleClass = "border-border/50 opacity-60";
              }
            }

            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleSelectOption(opt.label)}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${styleClass}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-bold">
                    {opt.label}
                  </span>
                  <span className="leading-relaxed">{opt.text}</span>
                </div>
                {hasAnswered && isCorrect && (
                  <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                )}
                {hasAnswered && isPicked && !isCorrect && (
                  <XCircle strokeWidth={1.75} className="h-4 w-4 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Footer & Explanation Toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <span className="text-xs text-muted-foreground">
          Kaynak:{" "}
          <strong className="font-medium text-foreground">
            {question.source.title}
          </strong>
        </span>

        <button
          type="button"
          onClick={() => setShowSolution((p) => !p)}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-primary transition-colors duration-150 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HelpCircle strokeWidth={1.75} className="h-4 w-4" />
          <span>{showSolution ? "Çözümü Gizle" : "Çözümü Göster"}</span>
          {showSolution ? (
            <ChevronUp strokeWidth={1.75} className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown strokeWidth={1.75} className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showSolution && (
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mt-3 rounded-xl border border-border/70 bg-muted/40 p-4">
              <div className="mb-1.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {question.correctOption
                  ? `Doğru Cevap: ${question.correctOption} Şıkkı`
                  : "Adım Adım Örnek Çözüm"}
              </div>
              <MarkdownRenderer content={question.explanationMarkdown} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
