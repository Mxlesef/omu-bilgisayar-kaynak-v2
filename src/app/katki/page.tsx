"use client";

import React, { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Database,
  FilePlus2,
  HelpCircle,
  Link2,
  Loader2,
  PlusCircle,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useStudy } from "@/context/StudyContext";
import {
  createExternalResourceLink,
  seedFirestoreFromLocal,
} from "@/lib/data-service";
import {
  RESOURCE_PROVIDER_META,
  validateSafeHttpsUrl,
} from "@/lib/resource-links";
import {
  SOURCE_CATEGORY_META,
  type Difficulty,
  type ExamType,
  type SourceCategory,
} from "@/types/curriculum";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { MarkdownToolbar } from "@/components/MarkdownToolbar";
import { ContributionGateBanner } from "@/components/ContributionGateBanner";
import { ErrorState } from "@/components/ui/ErrorState";

type ContributeTab = "topic" | "question" | "link";

function parseInitialTab(param: string | null): ContributeTab {
  if (param === "question" || param === "soru") return "question";
  if (param === "link" || param === "kaynak") return "link";
  return "topic";
}

function ContributePageInner() {
  const { user, isAdmin } = useAuth();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const {
    courses,
    dataMode,
    addCustomTopic,
    addCustomQuestion,
    addCustomResource,
    refreshDataset,
  } = useStudy();

  const [tab, setTab] = useState<ContributeTab>(() =>
    parseInitialTab(searchParams.get("sekme"))
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Topic / Rich Markdown Form
  const [tCourseId, setTCourseId] = useState(courses[0]?.id || "bil203");
  const [tTitle, setTTitle] = useState("");
  const [tSummary, setTSummary] = useState("");
  const [tDifficulty, setTDifficulty] = useState<Difficulty>("orta");
  const [tSourceCat, setTSourceCat] = useState<SourceCategory>("topluluk");
  const [tSourceTitle, setTSourceTitle] = useState("Öğrenci Ders Notu");
  const [tResourceUrl, setTResourceUrl] = useState("");
  const [tMarkdown, setTMarkdown] = useState(
    "## Konu Başlığı\n\nBuraya **Markdown**, kod örnekleri ve LaTeX formülleri ($O(n \\log n)$) yazabilirsiniz."
  );
  const tMarkdownRef = useRef<HTMLTextAreaElement | null>(null);

  // Question Form
  const [qCourseId, setQCourseId] = useState(courses[0]?.id || "bil203");
  const [qDifficulty, setQDifficulty] = useState<Difficulty>("orta");
  const [qExamType, setQExamType] = useState<ExamType>("vize");
  const [qSourceCat, setQSourceCat] = useState<SourceCategory>("cikmis-soru");
  const [qSourceTitle, setQSourceTitle] = useState("OMÜ Çıkmış Vize Sorusu");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptA, setQOptA] = useState("");
  const [qOptB, setQOptB] = useState("");
  const [qOptC, setQOptC] = useState("");
  const [qOptD, setQOptD] = useState("");
  const [qCorrect, setQCorrect] = useState<"A" | "B" | "C" | "D">("A");
  const [qExplanation, setQExplanation] = useState("");

  // External Resource Link Form
  const [rCourseId, setRCourseId] = useState(courses[0]?.id || "bil203");
  const [rTitle, setRTitle] = useState("");
  const [rDesc, setRDesc] = useState("");
  const [rCategory, setRCategory] = useState<SourceCategory>("omu-notu");
  const [rUrl, setRUrl] = useState("");

  const liveTopicUrlCheck = tResourceUrl.trim()
    ? validateSafeHttpsUrl(tResourceUrl)
    : null;
  const liveResourceUrlCheck = rUrl.trim() ? validateSafeHttpsUrl(rUrl) : null;

  const handleTopicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      let validatedSourceUrl: string | undefined;
      if (tResourceUrl.trim()) {
        const check = validateSafeHttpsUrl(tResourceUrl);
        if (!check.valid) {
          throw new Error(check.error);
        }
        validatedSourceUrl = check.normalizedUrl;
      }

      const sourceEntry = {
        id: `src-${Date.now()}`,
        title: tSourceTitle.trim(),
        author: user?.displayName || "OMÜ Öğrencisi",
        category: tSourceCat,
        year: 2026,
        ...(validatedSourceUrl ? { url: validatedSourceUrl } : {}),
      };

      const newTopic = {
        id: `custom-topic-${Date.now()}`,
        courseId: tCourseId,
        order: 99,
        title: tTitle.trim(),
        summary: tSummary.trim(),
        estimatedMinutes: 20,
        difficulty: tDifficulty,
        tags: ["Katkı"],
        sources: [sourceEntry],
        contentMarkdown: tMarkdown,
        createdBy: user?.displayName || "OMÜ Öğrencisi",
        status: "approved" as const,
      };

      const isRemoteUser = Boolean(
        isFirebaseConfigured && db && user && !user.isDemo
      );

      if (isRemoteUser && db && user) {
        await addDoc(collection(db, "topics"), {
          courseId: tCourseId,
          order: 99,
          title: tTitle.trim(),
          summary: tSummary.trim(),
          estimatedMinutes: 20,
          difficulty: tDifficulty,
          tags: ["Katkı"],
          sources: [sourceEntry],
          contentMarkdown: tMarkdown,
          authorId: user.uid,
          authorName: user.displayName,
          status: isAdmin ? "approved" : "pending",
          createdAt: serverTimestamp(),
        });
        if (isAdmin) {
          await refreshDataset();
        }
      } else {
        addCustomTopic(newTopic);
      }

      setTTitle("");
      setTSummary("");
      setTResourceUrl("");
      setStatusMsg(
        isRemoteUser
          ? isAdmin
            ? "Konu anlatımı Firestore'a eklendi ve yayınlandı."
            : "Konu anlatımınız yönetici onay kuyruğuna (pending) gönderildi. Onaylandıktan sonra müfredatta yayınlanacaktır."
          : "Markdown konu notu yerel çalışma alanınıza eklendi."
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Kayıt başarısız.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const newQuestion = {
        id: `custom-q-${Date.now()}`,
        courseId: qCourseId,
        type: "coktan-secmeli" as const,
        difficulty: qDifficulty,
        examType: qExamType,
        source: {
          id: `qs-${Date.now()}`,
          title: qSourceTitle.trim(),
          author: user?.displayName || "OMÜ Öğrencisi",
          category: qSourceCat,
          year: 2026,
        },
        promptMarkdown: qPrompt,
        options: [
          { label: "A" as const, text: qOptA },
          { label: "B" as const, text: qOptB },
          { label: "C" as const, text: qOptC },
          { label: "D" as const, text: qOptD },
        ],
        correctOption: qCorrect,
        explanationMarkdown: qExplanation,
      };

      const isRemoteUser = Boolean(
        isFirebaseConfigured && db && user && !user.isDemo
      );

      if (isRemoteUser && db && user) {
        await addDoc(collection(db, "questions"), {
          courseId: qCourseId,
          type: "coktan-secmeli",
          promptMarkdown: qPrompt,
          difficulty: qDifficulty,
          examType: qExamType,
          sourceType: qExamType,
          source: newQuestion.source,
          options: newQuestion.options,
          correctOption: qCorrect,
          solutionMarkdown: qExplanation,
          explanationMarkdown: qExplanation,
          authorId: user.uid,
          authorName: user.displayName,
          status: isAdmin ? "approved" : "pending",
          createdAt: serverTimestamp(),
        });
        if (isAdmin) {
          await refreshDataset();
        }
      } else {
        addCustomQuestion(newQuestion);
      }

      setQPrompt("");
      setQOptA("");
      setQOptB("");
      setQOptC("");
      setQOptD("");
      setQExplanation("");
      setStatusMsg(
        isRemoteUser && !isAdmin
          ? "Sorunuz yönetici onay kuyruğuna (pending) gönderildi. Onaylandıktan sonra soru bankasında görünecektir."
          : "Yeni soru başarıyla eklendi."
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Soru eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExternalLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const resource = await createExternalResourceLink({
        courseId: rCourseId,
        resourceUrl: rUrl,
        title: rTitle,
        description: rDesc,
        category: rCategory,
        authorId: user?.uid || "demo-omu-student",
        authorName: user?.displayName || "OMÜ Öğrencisi",
        isAdmin,
      });
      if (!isFirebaseConfigured || !db) {
        addCustomResource(resource);
      } else if (isAdmin) {
        await refreshDataset();
      }
      setRTitle("");
      setRDesc("");
      setRUrl("");
      setStatusMsg(
        isFirebaseConfigured && db
          ? isAdmin
            ? "Harici kaynak bağlantısı Cloud Firestore'a kaydedildi ve yayınlandı."
            : "Harici kaynak bağlantınız yönetici onay kuyruğuna (pending) gönderildi."
          : "Harici kaynak bağlantısı yerel önizleme olarak dersin Kaynaklar sekmesine eklendi."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Bağlantı kaydedilemedi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeedFirestore = async () => {
    setSubmitting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await seedFirestoreFromLocal(user?.uid);
      await refreshDataset();
      setStatusMsg(
        `Firestore senkronize edildi: ${res.seededCourses} ders, ${res.seededTopics} konu, ${res.seededQuestions} soru aktarıldı.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Firestore seed işlemi için admin yetkisi ve Firebase bağlantısı gerekir."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
              <span>TOPLULUK &amp; CLOUD FİRESTORE KATKISI</span>
            </div>
            <h1 className="mt-2 text-3xl font-syne font-bold tracking-[-0.04em] text-white sm:text-4xl">
              Not, Soru ve Kaynak Linki Katkısı
            </h1>
            <p className="mt-1.5 max-w-[68ch] text-sm text-muted-foreground">
              OMÜ Bilgisayar Mühendisliği arşivine zengin metin/Markdown ders
              notu, çözümlü soru veya Google Drive, OneDrive, GitHub, Notion
              üzerindeki kaynak bağlantısı ekleyin.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs shadow-surface">
            <div className="flex items-center gap-2 font-semibold text-white">
              <Database strokeWidth={1.75} className="h-4 w-4 text-accent" />
              <span>
                Veri Modu:{" "}
                {dataMode === "firestore"
                  ? "Firestore Canlı (Spark)"
                  : "Yerel Müfredat Arşivi"}
              </span>
            </div>
            {isFirebaseConfigured && isAdmin && (
              <button
                type="button"
                onClick={handleSeedFirestore}
                disabled={submitting}
                className="mt-2.5 h-9 w-full cursor-pointer rounded-lg bg-white px-3 font-semibold text-black hover:bg-white/90 disabled:opacity-60"
              >
                Müfredatı Firestore&apos;a Aktar (Seed)
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            {
              id: "topic",
              label: "Zengin Metin / Markdown Not Ekle",
              icon: FilePlus2,
            },
            { id: "question", label: "Soru Ekle", icon: HelpCircle },
            {
              id: "link",
              label: "Harici Kaynak Bağlantısı Ekle",
              icon: Link2,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ContributeTab)}
                className={`relative isolate inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                  active
                    ? "bg-accent text-black border-accent"
                    : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={
                      shouldReduceMotion ? undefined : "contribute-tab-pill"
                    }
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-xl bg-accent"
                  />
                )}
                <Icon strokeWidth={1.75} className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-200">
            <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mt-5">
            <ErrorState message={errorMsg} onRetry={() => setErrorMsg(null)} retryLabel="Kapat" />
          </div>
        )}

        <div className="mt-6">
          <ContributionGateBanner actionLabel="not, soru veya harici kaynak bağlantısı eklemek">
            {/* Topic / Rich Markdown Form + Live Preview */}
            {tab === "topic" && (
              <div className="grid gap-8 lg:grid-cols-2">
                <form
                  onSubmit={handleTopicSubmit}
                  className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="t-course" className="text-xs font-medium text-white">
                        Ders
                      </label>
                      <select
                        id="t-course"
                        value={tCourseId}
                        onChange={(e) => setTCourseId(e.target.value)}
                        className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} — {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="t-diff" className="text-xs font-medium text-white">
                        Zorluk
                      </label>
                      <select
                        id="t-diff"
                        value={tDifficulty}
                        onChange={(e) =>
                          setTDifficulty(e.target.value as Difficulty)
                        }
                        className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                      >
                        <option value="kolay">Kolay</option>
                        <option value="orta">Orta</option>
                        <option value="zor">Zor</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-title" className="text-xs font-medium text-white">
                      Konu Başlığı
                    </label>
                    <input
                      id="t-title"
                      type="text"
                      required
                      maxLength={200}
                      value={tTitle}
                      onChange={(e) => setTTitle(e.target.value)}
                      placeholder="Örn: Red-Black Ağaçlarında Dengeleme Kuralları"
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-summary" className="text-xs font-medium text-white">
                      Kısa Özet
                    </label>
                    <input
                      id="t-summary"
                      type="text"
                      required
                      maxLength={500}
                      value={tSummary}
                      onChange={(e) => setTSummary(e.target.value)}
                      placeholder="1-2 cümlelik özet"
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="t-src-cat" className="text-xs font-medium text-white">
                        Kaynak Türü
                      </label>
                      <select
                        id="t-src-cat"
                        value={tSourceCat}
                        onChange={(e) =>
                          setTSourceCat(e.target.value as SourceCategory)
                        }
                        className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                      >
                        {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                          <option key={k} value={k}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="t-src-title"
                        className="text-xs font-medium text-white"
                      >
                        Kaynak Adı
                      </label>
                      <input
                        id="t-src-title"
                        type="text"
                        required
                        maxLength={150}
                        value={tSourceTitle}
                        onChange={(e) => setTSourceTitle(e.target.value)}
                        className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="t-resource-url"
                        className="text-xs font-medium text-white"
                      >
                        Harici Kaynak URL (Opsiyonel — Drive / OneDrive / GitHub / Notion)
                      </label>
                      {liveTopicUrlCheck?.valid && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            RESOURCE_PROVIDER_META[liveTopicUrlCheck.provider]
                              .badgeClass
                          }`}
                        >
                          {liveTopicUrlCheck.providerLabel}
                        </span>
                      )}
                    </div>
                    <input
                      id="t-resource-url"
                      type="url"
                      maxLength={2048}
                      value={tResourceUrl}
                      onChange={(e) => setTResourceUrl(e.target.value)}
                      placeholder="https://drive.google.com/... veya https://github.com/..."
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 font-mono text-xs text-white focus:border-accent focus:outline-none"
                    />
                    {liveTopicUrlCheck && !liveTopicUrlCheck.valid && (
                      <span className="text-[11px] font-medium text-accent">
                        {liveTopicUrlCheck.error}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-md" className="text-xs font-medium text-white">
                      İçerik (Zengin Metin / Markdown + LaTeX)
                    </label>
                    <MarkdownToolbar
                      textareaRef={tMarkdownRef}
                      value={tMarkdown}
                      onChange={setTMarkdown}
                    />
                    <textarea
                      ref={tMarkdownRef}
                      id="t-md"
                      rows={9}
                      required
                      maxLength={50000}
                      value={tMarkdown}
                      onChange={(e) => setTMarkdown(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-white/5 p-3 font-mono text-xs text-white focus:border-accent focus:outline-none"
                    />
                    <span className="text-[11px] text-muted-foreground">
                      Satır içi formüller için{" "}
                      <code className="font-mono">$...$</code>, blok formüller
                      için <code className="font-mono">$$...$$</code>{" "}
                      kullanabilirsiniz.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97] disabled:opacity-60"
                  >
                    {submitting && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <span>Konu Anlatımını Kaydet</span>
                  </button>
                </form>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface">
                  <div className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Canlı Markdown + LaTeX Önizleme
                  </div>
                  <MarkdownRenderer content={tMarkdown} />
                </div>
              </div>
            )}

            {/* Question Form */}
            {tab === "question" && (
              <form
                onSubmit={handleQuestionSubmit}
                className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="qf-course" className="text-xs font-medium text-white">
                      Ders
                    </label>
                    <select
                      id="qf-course"
                      value={qCourseId}
                      onChange={(e) => setQCourseId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="qf-diff" className="text-xs font-medium text-white">
                      Zorluk
                    </label>
                    <select
                      id="qf-diff"
                      value={qDifficulty}
                      onChange={(e) =>
                        setQDifficulty(e.target.value as Difficulty)
                      }
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      <option value="kolay">Kolay</option>
                      <option value="orta">Orta</option>
                      <option value="zor">Zor</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="qf-exam" className="text-xs font-medium text-white">
                      Sınav Türü
                    </label>
                    <select
                      id="qf-exam"
                      value={qExamType}
                      onChange={(e) => setQExamType(e.target.value as ExamType)}
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      <option value="vize">Vize</option>
                      <option value="final">Final</option>
                      <option value="quiz">Quiz</option>
                      <option value="calisma">Çalışma Sorusu</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="qf-srccat" className="text-xs font-medium text-white">
                      Kaynak Türü
                    </label>
                    <select
                      id="qf-srccat"
                      value={qSourceCat}
                      onChange={(e) =>
                        setQSourceCat(e.target.value as SourceCategory)
                      }
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                        <option key={k} value={k}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="qf-srctitle"
                      className="text-xs font-medium text-white"
                    >
                      Kaynak Etiketi
                    </label>
                    <input
                      id="qf-srctitle"
                      type="text"
                      required
                      maxLength={150}
                      value={qSourceTitle}
                      onChange={(e) => setQSourceTitle(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qf-prompt" className="text-xs font-medium text-white">
                    Soru Metni (Markdown + LaTeX)
                  </label>
                  <textarea
                    id="qf-prompt"
                    rows={4}
                    required
                    maxLength={10000}
                    value={qPrompt}
                    onChange={(e) => setQPrompt(e.target.value)}
                    placeholder="Soruyu buraya yazın..."
                    className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={qOptA}
                    onChange={(e) => setQOptA(e.target.value)}
                    placeholder="A şıkkı"
                    aria-label="A şıkkı"
                    className="h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={qOptB}
                    onChange={(e) => setQOptB(e.target.value)}
                    placeholder="B şıkkı"
                    aria-label="B şıkkı"
                    className="h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={qOptC}
                    onChange={(e) => setQOptC(e.target.value)}
                    placeholder="C şıkkı"
                    aria-label="C şıkkı"
                    className="h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={qOptD}
                    onChange={(e) => setQOptD(e.target.value)}
                    placeholder="D şıkkı"
                    aria-label="D şıkkı"
                    className="h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qf-correct" className="text-xs font-medium text-white">
                    Doğru Şık
                  </label>
                  <select
                    id="qf-correct"
                    value={qCorrect}
                    onChange={(e) =>
                      setQCorrect(e.target.value as "A" | "B" | "C" | "D")
                    }
                    className="h-10 w-32 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-white focus:border-accent focus:outline-none"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qf-exp" className="text-xs font-medium text-white">
                    Çözüm Açıklaması
                  </label>
                  <textarea
                    id="qf-exp"
                    rows={3}
                    required
                    maxLength={20000}
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    placeholder="Adım adım çözüm..."
                    className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97]"
                >
                  <span>Soruyu Kaydet</span>
                </button>
              </form>
            )}

            {/* External Resource Link Form */}
            {tab === "link" && (
              <form
                onSubmit={handleExternalLinkSubmit}
                className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rl-course" className="text-xs font-medium text-white">
                      Ders
                    </label>
                    <select
                      id="rl-course"
                      value={rCourseId}
                      onChange={(e) => setRCourseId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rl-cat" className="text-xs font-medium text-white">
                      Kaynak Türü
                    </label>
                    <select
                      id="rl-cat"
                      value={rCategory}
                      onChange={(e) =>
                        setRCategory(e.target.value as SourceCategory)
                      }
                      className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs text-white focus:border-accent focus:outline-none"
                    >
                      {Object.entries(SOURCE_CATEGORY_META).map(([k, m]) => (
                        <option key={k} value={k}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="rl-title" className="text-xs font-medium text-white">
                    Kaynak Başlığı
                  </label>
                  <input
                    id="rl-title"
                    type="text"
                    required
                    maxLength={200}
                    value={rTitle}
                    onChange={(e) => setRTitle(e.target.value)}
                    placeholder="Örn: BİL203 2024 Güz Vize Çözümlü Drive Arşivi"
                    className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="rl-desc" className="text-xs font-medium text-white">
                    Açıklama
                  </label>
                  <input
                    id="rl-desc"
                    type="text"
                    required
                    maxLength={2000}
                    value={rDesc}
                    onChange={(e) => setRDesc(e.target.value)}
                    placeholder="Bağlantıdaki PDF, kod veya ders notu içeriği hakkında kısa bilgi"
                    className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="rl-url" className="text-xs font-medium text-white">
                      Harici Kaynak Bağlantısı (Yalnızca HTTPS — Google Drive,
                      OneDrive, GitHub, Notion)
                    </label>
                    {liveResourceUrlCheck?.valid && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          RESOURCE_PROVIDER_META[liveResourceUrlCheck.provider]
                            .badgeClass
                        }`}
                      >
                        <Link2 strokeWidth={1.75} className="h-3 w-3" />
                        {liveResourceUrlCheck.providerLabel} algılandı
                      </span>
                    )}
                  </div>
                  <input
                    id="rl-url"
                    type="url"
                    required
                    maxLength={2048}
                    value={rUrl}
                    onChange={(e) => setRUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/... veya https://github.com/..."
                    className="h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 font-mono text-xs text-white focus:border-accent focus:outline-none"
                  />
                  {liveResourceUrlCheck && !liveResourceUrlCheck.valid ? (
                    <span className="text-[11px] font-medium text-accent">
                      {liveResourceUrlCheck.error}
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">
                      Google Drive veya OneDrive bağlantılarında paylaşım
                      ayarını &ldquo;Bağlantıya sahip olan herkes
                      görüntüleyebilir&rdquo; olarak açmayı unutmayın.
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={
                    submitting || !liveResourceUrlCheck?.valid || !rTitle.trim()
                  }
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Link2 strokeWidth={1.75} className="h-4 w-4" />
                  )}
                  <span>Harici Kaynak Bağlantısını Ekle</span>
                </button>
              </form>
            )}
          </ContributionGateBanner>
        </div>
      </div>
    </div>
  );
}

export default function ContributePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 font-mono text-xs text-muted-foreground">
          Katkı formu yükleniyor...
        </div>
      }
    >
      <ContributePageInner />
    </Suspense>
  );
}
