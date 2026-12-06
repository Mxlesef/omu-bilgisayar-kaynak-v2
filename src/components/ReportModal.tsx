"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, Flag, X } from "lucide-react";
import { useCommunity } from "@/context/CommunityContext";
import { useAuth } from "@/context/AuthContext";
import {
  REPORT_REASON_META,
  type ReportReason,
  type ReportTargetType,
} from "@/types/community";

export interface ReportTargetPayload {
  targetId: string;
  targetType: ReportTargetType;
  courseId: string;
  courseCode: string;
  targetTitle: string;
  targetPreview: string;
  targetAuthorId: string;
  targetAuthorName: string;
  discussionId?: string;
}

interface ReportModalProps {
  open: boolean;
  target: ReportTargetPayload | null;
  onClose: () => void;
}

export function ReportModal({ open, target, onClose }: ReportModalProps) {
  const { canContribute, user } = useAuth();
  const { reportContent, hasUserReported } = useCommunity();
  const shouldReduceMotion = useReducedMotion();

  const [reason, setReason] = useState<ReportReason>("spam");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  if (!target) return null;

  const alreadyReported = hasUserReported(target.targetType, target.targetId);

  const handleClose = () => {
    setError(null);
    setResultMsg(null);
    setDescription("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user || !canContribute) {
      setError(
        "İçerik bildirmek için doğrulanmış bir OMÜ hesabıyla giriş yapmalısınız."
      );
      return;
    }

    if (alreadyReported) {
      setError("Bu içeriği daha önce zaten bildirdiniz.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await reportContent({
        ...target,
        reason,
        description,
      });
      setResultMsg(
        res.autoHidden
          ? "Bildiriminiz alındı. Bu içerik 3 bildirime ulaştığı için yönetici incelemesine kadar otomatik olarak gizlendi."
          : "Bildiriminiz moderasyon ekibine iletildi. Katkınız için teşekkürler."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rapor gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="İçeriği Bildir"
          onClick={handleClose}
        >
          <motion.div
            initial={
              shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }
            }
            animate={
              shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                  <Flag strokeWidth={1.75} className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    İçeriği Bildir / Raporla
                  </h2>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {target.courseCode} · {target.targetTitle.slice(0, 40)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Kapat"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            {resultMsg ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      strokeWidth={1.75}
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    />
                    <span>{resultMsg}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 w-full cursor-pointer rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  Kapat
                </button>
              </div>
            ) : alreadyReported ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
                  <div className="flex items-start gap-2">
                    <AlertCircle strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Bu içeriği daha önce bildirdiniz. Bir kullanıcı aynı
                      içeriği en fazla 1 kez raporlayabilir.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 w-full cursor-pointer rounded-xl border border-border/70 bg-muted/50 px-4 text-xs font-semibold text-foreground"
                >
                  Tamam
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-2">
                  <span className="block font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Bildirim Nedeni
                  </span>
                  {(Object.keys(REPORT_REASON_META) as ReportReason[]).map(
                    (key) => {
                      const meta = REPORT_REASON_META[key];
                      const active = reason === key;
                      return (
                        <label
                          key={key}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors duration-150 ${
                            active
                              ? "border-primary/40 bg-primary/8"
                              : "border-border/70 bg-muted/30 hover:border-border"
                          }`}
                        >
                          <input
                            type="radio"
                            name="report-reason"
                            value={key}
                            checked={active}
                            onChange={() => setReason(key)}
                            className="mt-0.5 accent-rose-700"
                          />
                          <div>
                            <div className="font-semibold text-foreground">
                              {meta.label}
                            </div>
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {meta.description}
                            </div>
                          </div>
                        </label>
                      );
                    }
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="report-desc"
                    className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Açıklama (Opsiyonel)
                  </label>
                  <textarea
                    id="report-desc"
                    rows={3}
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Moderatöre iletmek istediğiniz detay..."
                    className="w-full rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-primary"
                  >
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="h-10 flex-1 cursor-pointer rounded-xl border border-border/70 bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 flex-1 cursor-pointer rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? "Gönderiliyor..." : "Raporu Gönder"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
