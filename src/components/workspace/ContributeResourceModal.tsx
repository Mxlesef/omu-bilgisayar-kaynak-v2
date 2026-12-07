"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  GitPullRequest,
  Link2,
  X,
} from "lucide-react";
import {
  RESOURCE_TYPE_META,
  type Course,
  type ResourceType,
} from "@/types/curriculum";
import {
  RESOURCE_PROVIDER_META,
  validateSafeHttpsUrl,
} from "@/lib/resource-links";
import { SPRING_DEFAULT } from "@/lib/motion";

interface ContributeResourceModalProps {
  open: boolean;
  onClose: () => void;
  course?: Course;
}

const RESOURCE_TYPES = Object.keys(RESOURCE_TYPE_META) as ResourceType[];

function escapeString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ");
}

export function ContributeResourceModal({
  open,
  onClose,
  course,
}: ContributeResourceModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [resourceType, setResourceType] = useState<ResourceType>("Ders Notu");
  const [title, setTitle] = useState(
    course ? `${course.code} ${course.name} — Çalışma Notu` : ""
  );
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [uploadedBy, setUploadedBy] = useState("");
  const [copied, setCopied] = useState(false);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const urlCheck = url.trim() ? validateSafeHttpsUrl(url) : null;

  const snippet = useMemo(() => {
    const courseId = course?.id ?? "bil103";
    const courseCode = course?.code ?? "BİL103";
    const semester = course?.semester ?? 1;
    const safeTitle =
      title.trim() || `${courseCode} — Konu Özeti / Kaynak Başlığı`;
    const safeDesc =
      description.trim() ||
      "Konu anlatımı, çözümlü örnekler veya laboratuvar şablonları.";
    const safeUrl =
      url.trim() || "https://github.com/kullanici/omu-kaynak-reposu";
    const safeAuthor = uploadedBy.trim() || "Ad Soyad";
    const slugTail = safeTitle
      .toLocaleLowerCase("tr-TR")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 18);

    return `  defineResource({
    id: "ext-${courseId}-${slugTail || "katki"}",
    courseId: "${courseId}",
    courseCode: "${courseCode}",
    semester: ${semester},
    resourceType: "${resourceType}",
    title: "${escapeString(safeTitle)}",
    description: "${escapeString(safeDesc)}",
    updatedAt: "${todayIso}",
    url: "${escapeString(safeUrl)}",
    uploadedBy: "${escapeString(safeAuthor)}",
  }),`;
  }, [course, resourceType, title, description, url, uploadedBy, todayIso]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard izin hatasını yoksay
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="PR ile Kaynak Katkısı Oluştur"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 12 }
            }
            transition={SPRING_DEFAULT}
            className="surface-tactile relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
          >
            {/* Başlık */}
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="inline-flex items-center gap-2 meta-mono text-[10.5px] font-semibold uppercase tracking-widest text-accent">
                  <GitPullRequest className="h-3.5 w-3.5" />
                  <span>FORK + PR KAYNAK ŞABLONU</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-foreground">
                  {course
                    ? `${course.code} · Yeni Kaynak Ekle`
                    : "Yeni Kaynak Katkısı Oluştur"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Bilgileri doldurun, oluşan{" "}
                  <code className="font-mono text-foreground">
                    defineResource(...)
                  </code>{" "}
                  bloğunu kopyalayıp{" "}
                  <code className="font-mono text-accent">
                    src/data/resources.ts
                  </code>{" "}
                  dosyasına ekleyerek PR açın.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Modalı kapat"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-0 text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form Alanları */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-metric">
                  Kaynak Türü
                </label>
                <select
                  value={resourceType}
                  onChange={(e) =>
                    setResourceType(e.target.value as ResourceType)
                  }
                  className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-border bg-surface-0 px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none"
                >
                  {RESOURCE_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {RESOURCE_TYPE_META[rt].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-metric">
                  Katkıda Bulunan
                </label>
                <input
                  type="text"
                  value={uploadedBy}
                  onChange={(e) => setUploadedBy(e.target.value)}
                  placeholder="Ad Soyad / GitHub Kullanıcı Adı"
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-0 px-3 text-xs text-foreground placeholder:text-metric focus:border-accent focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-metric">
                  Kaynak Başlığı
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn. BİL203 AVL Ağaçları ve Heap Çözümlü Notlar"
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-0 px-3 text-xs text-foreground placeholder:text-metric focus:border-accent focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-metric">
                  Kısa Açıklama
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="İçeriği kısaca özetleyin (haftalar, kapsanan konular vb.)"
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-0 px-3 text-xs text-foreground placeholder:text-metric focus:border-accent focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-metric">
                    HTTPS Kaynak Bağlantısı
                  </label>
                  {urlCheck?.valid && (
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 meta-mono text-[10px] font-semibold ${
                        RESOURCE_PROVIDER_META[urlCheck.provider].badgeClass
                      }`}
                    >
                      <Link2 className="h-3 w-3" />
                      {urlCheck.providerLabel}
                    </span>
                  )}
                </div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/... veya https://drive.google.com/..."
                  className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-0 px-3 font-mono text-xs text-foreground placeholder:text-metric focus:border-accent focus:outline-none"
                />
                {urlCheck && !urlCheck.valid && (
                  <p className="mt-1 text-[11px] text-amber-300">
                    {urlCheck.error}
                  </p>
                )}
              </div>
            </div>

            {/* Canlı TypeScript Şablonu */}
            <div className="mt-5 rounded-xl border border-border bg-surface-0 p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="meta-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                  src/data/resources.ts Şablonu
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Tek Tıkla Kopyala</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-foreground/90">
                <code>{snippet}</code>
              </pre>
            </div>

            {/* 3 Adımlı PR Özeti */}
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-4 meta-mono text-[11px] text-muted-foreground sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-surface-0 px-3 py-2">
                <strong className="text-accent">01.</strong> Repoyu fork et ve
                branch aç
              </div>
              <div className="rounded-lg border border-border bg-surface-0 px-3 py-2">
                <strong className="text-accent">02.</strong>{" "}
                <code className="text-foreground">src/data/resources.ts</code>{" "}
                içine yapıştır
              </div>
              <div className="rounded-lg border border-border bg-surface-0 px-3 py-2">
                <strong className="text-accent">03.</strong>{" "}
                <code className="text-foreground">npm run build</code> ile
                doğrula &amp; PR gönder
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
