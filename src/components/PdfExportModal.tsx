"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CheckSquare,
  CircleNotch,
  DownloadSimple,
  FilePdf,
  Printer,
  Square,
  X,
} from "@phosphor-icons/react";
import {
  EXAM_TYPE_META,
  DIFFICULTY_META,
  SOURCE_CATEGORY_META,
  type Course,
  type Question,
  type SourceCategory,
  type Topic,
} from "@/types/curriculum";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { exportElementToPdf, slugifyPdfFilename } from "@/lib/pdf-export";

export type PdfScope = "topics" | "questions" | "full";
export type PdfAnswerMode = "inline" | "end" | "none";

interface PdfExportModalProps {
  open: boolean;
  onClose: () => void;
  course: Course;
  topics: Topic[];
  questions: Question[];
  initialScope?: PdfScope;
  initialTopicId?: string;
}

export function PdfExportModal({
  open,
  onClose,
  course,
  topics,
  questions,
  initialScope = "full",
  initialTopicId,
}: PdfExportModalProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scope, setScope] = useState<PdfScope>(initialScope);
  const [answerMode, setAnswerMode] = useState<PdfAnswerMode>("inline");
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    initialTopicId ? [initialTopicId] : topics.map((t) => t.id)
  );
  const [sourceFilter, setSourceFilter] = useState<SourceCategory | "all">(
    "all"
  );
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const activeTopics = useMemo(() => {
    return topics.filter((t) => {
      const inSelection = selectedTopicIds.includes(t.id);
      const inSource =
        sourceFilter === "all" ||
        t.sources.some((s) => s.category === sourceFilter);
      return inSelection && inSource;
    });
  }, [topics, selectedTopicIds, sourceFilter]);

  const activeQuestions = useMemo(() => {
    return questions.filter(
      (q) => sourceFilter === "all" || q.source.category === sourceFilter
    );
  }, [questions, sourceFilter]);

  if (!open) return null;

  const toggleTopic = (id: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDownloadPdf = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    setExportError(null);
    setExportSuccess(false);
    try {
      const suffix =
        scope === "topics"
          ? "Konu-Anlatimi"
          : scope === "questions"
          ? "Soru-Bankasi"
          : "Tam-Ders-Paketi";
      const fileName = slugifyPdfFilename(
        course.code,
        `${course.name}-${suffix}`
      );
      await exportElementToPdf(sheetRef.current, fileName);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3500);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : "PDF üretimi sırasında hata oluştu. Yazdır seçeneğini deneyebilirsiniz."
      );
    } finally {
      setExporting(false);
    }
  };

  const handleVectorPrint = () => {
    window.print();
  };

  const showTopics = scope === "topics" || scope === "full";
  const showQuestions = scope === "questions" || scope === "full";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-2 backdrop-blur-sm sm:p-4 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="A4 PDF İndirme Stüdyosu"
    >
      <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-[#FAFAFA] shadow-2xl dark:border-zinc-800 dark:bg-[#09090B] print:h-auto print:max-w-none print:border-none print:bg-white print:shadow-none">
        {/* Studio Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 py-3.5 dark:border-zinc-800 dark:bg-[#111113]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#9F1239]/20 bg-[#9F1239]/10 text-[#9F1239] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400">
              <FilePdf weight="duotone" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                A4 PDF Baskı Stüdyosu —{" "}
                <span className="font-mono text-[#9F1239] dark:text-rose-400">
                  {course.code}
                </span>
              </h2>
              <p className="text-xs text-zinc-500">
                Canlı A4 önizleme, soru çözüm düzeni ve tek tıkla PDF üretimi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVectorPrint}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-all hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Printer className="h-4 w-4" />
              <span>Vektörel Yazdır / Kaydet</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exporting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#9F1239] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#881337] active:scale-[0.98] disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <CircleNotch className="h-4 w-4 animate-spin" />
                  <span>PDF Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <DownloadSimple weight="bold" className="h-4 w-4" />
                  <span>PDF Olarak İndir (.pdf)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="PDF stüdyosunu kapat"
              className="cursor-pointer rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Studio Body */}
        <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[310px_1fr] print:block print:overflow-visible">
          {/* Left Settings Sidebar */}
          <aside className="no-print space-y-5 overflow-y-auto border-b border-zinc-200 bg-white p-5 lg:border-r lg:border-b-0 dark:border-zinc-800 dark:bg-[#111113]">
            <div>
              <h3 className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">
                İçerik Kapsamı
              </h3>
              <div className="space-y-1.5">
                {[
                  { id: "full", label: "Tam Ders Paketi (Konu + Sorular)" },
                  { id: "topics", label: "Sadece Konu Anlatımları" },
                  { id: "questions", label: "Sadece Soru Bankası" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScope(opt.id as PdfScope)}
                    className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      scope === opt.id
                        ? "border-[#9F1239] bg-[#9F1239]/8 text-[#9F1239] dark:border-rose-500 dark:bg-rose-500/15 dark:text-rose-300"
                        : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {showQuestions && (
              <div>
                <h3 className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">
                  Soru &amp; Çözüm Düzeni
                </h3>
                <div className="space-y-1.5">
                  {[
                    { id: "inline", label: "Çözümler Soruların Hemen Altında" },
                    {
                      id: "end",
                      label: "Cevap Anahtarı En Sonda (Sınav Kağıdı)",
                    },
                    { id: "none", label: "Çözümsüz (Çalışma Testi)" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAnswerMode(opt.id as PdfAnswerMode)}
                      className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        answerMode === opt.id
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                          : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pdf-source-filter"
                className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500"
              >
                Kaynak Filtresi
              </label>
              <select
                id="pdf-source-filter"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as SourceCategory | "all")
                }
                className="w-full cursor-pointer rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="all">Tüm Kaynaklar</option>
                {Object.entries(SOURCE_CATEGORY_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            {showTopics && topics.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">
                    Dahil Edilecek Konular
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedTopicIds(
                        selectedTopicIds.length === topics.length
                          ? []
                          : topics.map((t) => t.id)
                      )
                    }
                    className="cursor-pointer text-[11px] font-semibold text-[#9F1239] hover:underline dark:text-rose-400"
                  >
                    {selectedTopicIds.length === topics.length
                      ? "Tümünü Kaldır"
                      : "Tümünü Seç"}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {topics.map((t) => {
                    const checked = selectedTopicIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTopic(t.id)}
                        className="flex w-full cursor-pointer items-start gap-2 rounded-lg p-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        {checked ? (
                          <CheckSquare
                            weight="fill"
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#9F1239] dark:text-rose-400"
                          />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                        )}
                        <span className="leading-snug">{t.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {exportError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
              >
                {exportError}
              </div>
            )}
            {exportSuccess && (
              <div className="rounded-xl border border-zinc-300 bg-zinc-100 p-3 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
                PDF dosyası başarıyla oluşturuldu ve indirildi!
              </div>
            )}
          </aside>

          {/* Right Live A4 Preview */}
          <div className="overflow-y-auto bg-zinc-200/80 p-4 sm:p-8 dark:bg-zinc-950 print:overflow-visible print:bg-white print:p-0">
            <div
              ref={sheetRef}
              id="omu-pdf-a4-sheet"
              className="print-only-sheet pdf-paper-force mx-auto w-full max-w-[794px] rounded-sm bg-white p-8 text-[#09090B] shadow-xl sm:p-12 print:shadow-none"
            >
              {/* Academic A4 Masthead */}
              <div
                style={{
                  borderBottom: "2px solid #9F1239",
                  paddingBottom: "14px",
                  marginBottom: "20px",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-widest text-[#52525B]">
                  <span>
                    Ondokuz Mayıs Üniversitesi • Bilgisayar Mühendisliği
                  </span>
                  <span className="font-mono">
                    {course.year}. Sınıf • {course.semester}. Yarıyıl (
                    {course.term}) • {course.ects} AKTS
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <span className="rounded bg-[#9F1239] px-2.5 py-0.5 font-mono text-sm font-bold text-white">
                    {course.code}
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
                    {course.name}
                  </h1>
                </div>
                <p className="mt-1 text-xs text-[#52525B]">
                  {course.englishName} —{" "}
                  {scope === "topics"
                    ? "Konu Anlatım Föyü"
                    : scope === "questions"
                    ? "Çözümlü Soru Bankası"
                    : "Birleşik Ders Notu & Soru Paketi"}
                </p>

                {/* Sources Attribution Strip */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {course.sources.map((src) => (
                    <span
                      key={src.id}
                      style={{
                        backgroundColor:
                          SOURCE_CATEGORY_META[src.category].hexBg,
                        color: SOURCE_CATEGORY_META[src.category].hexColor,
                        border: "1px solid #E4E4E7",
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-semibold"
                    >
                      [{SOURCE_CATEGORY_META[src.category].shortLabel}]{" "}
                      {src.title}
                    </span>
                  ))}
                </div>
              </div>

              {/* Topics Section */}
              {showTopics && (
                <section className="space-y-8">
                  {activeTopics.length === 0 ? (
                    <p className="text-sm text-[#52525B]">
                      Seçili kriterlere uygun konu anlatımı bulunmuyor.
                    </p>
                  ) : (
                    activeTopics.map((topic, idx) => (
                      <article
                        key={topic.id}
                        style={{
                          borderBottom: "1px solid #E4E4E7",
                          paddingBottom: "20px",
                        }}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#9F1239]">
                            Bölüm {idx + 1}
                          </span>
                          <span className="text-[11px] text-[#52525B]">
                            Kaynak:{" "}
                            {topic.sources
                              .map((s) => `${s.title} (${s.author})`)
                              .join(" • ")}
                          </span>
                        </div>
                        <h2 className="mb-2 text-xl font-bold tracking-tight text-[#09090B]">
                          {topic.title}
                        </h2>
                        <p className="mb-4 text-xs italic text-[#52525B]">
                          {topic.summary}
                        </p>
                        <MarkdownRenderer content={topic.contentMarkdown} />
                      </article>
                    ))
                  )}
                </section>
              )}

              {/* Questions Section */}
              {showQuestions && (
                <section className={showTopics ? "mt-8" : ""}>
                  <div className="mb-4 flex items-center justify-between border-b border-[#D4D4D8] pb-2">
                    <h2 className="text-xl font-bold tracking-tight text-[#09090B]">
                      Soru Bankası ({activeQuestions.length} Soru)
                    </h2>
                    <span className="font-mono text-[11px] text-[#52525B]">
                      {answerMode === "inline"
                        ? "Çözümlü Baskı"
                        : answerMode === "end"
                        ? "Sınav Kağıdı + Arka Anahtar"
                        : "Çözümsüz Çalışma Kağıdı"}
                    </span>
                  </div>

                  {activeQuestions.length === 0 ? (
                    <p className="text-sm text-[#52525B]">
                      Seçili kriterlere uygun soru bulunamadı.
                    </p>
                  ) : (
                    <div className="space-y-6">
                      {activeQuestions.map((q, index) => (
                        <div
                          key={q.id}
                          style={{
                            border: "1px solid #E4E4E7",
                            borderRadius: "8px",
                            padding: "14px",
                            backgroundColor: "#FAFAFA",
                          }}
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="font-mono font-bold text-[#09090B]">
                              Soru {index + 1} •{" "}
                              {EXAM_TYPE_META[q.examType].label} (
                              {DIFFICULTY_META[q.difficulty].label})
                            </span>
                            <span className="text-[#52525B]">
                              Kaynak: {q.source.title}
                            </span>
                          </div>

                          <MarkdownRenderer content={q.promptMarkdown} />

                          {q.options && q.options.length > 0 && (
                            <ul className="mt-3 space-y-1 text-[13px] text-[#18181B]">
                              {q.options.map((opt) => (
                                <li key={opt.label} className="flex gap-2">
                                  <span className="font-mono font-bold">
                                    {opt.label})
                                  </span>
                                  <span>{opt.text}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {answerMode === "inline" && (
                            <div
                              style={{
                                marginTop: "12px",
                                padding: "10px 12px",
                                backgroundColor: "#F4F4F5",
                                borderLeft: "3px solid #9F1239",
                                borderRadius: "4px",
                              }}
                            >
                              <div className="mb-1 font-mono text-xs font-bold text-[#9F1239]">
                                {q.correctOption
                                  ? `Doğru Cevap: ${q.correctOption}`
                                  : "Örnek Çözüm"}
                              </div>
                              <MarkdownRenderer
                                content={q.explanationMarkdown}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {answerMode === "end" && activeQuestions.length > 0 && (
                    <div className="mt-10 border-t-2 border-[#09090B] pt-5">
                      <h3 className="mb-3 text-lg font-bold text-[#09090B]">
                        Cevap Anahtarı ve Çözümler
                      </h3>
                      <div className="space-y-3">
                        {activeQuestions.map((q, idx) => (
                          <div
                            key={`ans-${q.id}`}
                            className="border-b border-[#E4E4E7] pb-2 text-xs"
                          >
                            <span className="font-mono font-bold text-[#9F1239]">
                              Soru {idx + 1}:{" "}
                              {q.correctOption
                                ? `Cevap ${q.correctOption}`
                                : "Klasik Çözüm"}
                            </span>
                            <MarkdownRenderer content={q.explanationMarkdown} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Academic Footer */}
              <div className="mt-10 border-t border-[#E4E4E7] pt-4 text-center text-[10px] text-[#52525B]">
                OMÜ Bilgisayar Mühendisliği Ders &amp; Kaynak Platformu •{" "}
                {new Date().toLocaleDateString("tr-TR")} tarihinde üretildi.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
