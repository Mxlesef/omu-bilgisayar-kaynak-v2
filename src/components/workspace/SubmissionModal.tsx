"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { gsap } from "gsap";
import {
  Upload,
  X,
  CheckCircle2,
  Paperclip,
  ArrowRight,
} from "lucide-react";
import { useMagneticCursor } from "@/hooks/useMagneticCursor";

interface SubmissionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: { title: string; description: string; course: string; file: File | null }) => void;
}

/**
 * SubmissionModal — cinematic NOT PAYLAŞ modal.
 * Interactive file droppable zone, input tracking overlays, glowing success feedback.
 */
export function SubmissionModal({
  open,
  onClose,
  onSubmit,
}: SubmissionModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState<"idle" | "dropping" | "success">("idle");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [course, setCourse] = useState("");
  const dropRef = useRef<HTMLDivElement>(null);
  const submitRef = useMagneticCursor({ strength: 0.5, scale: 1.05 });

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setStage("dropping");
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setStage("idle");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setStage("idle");
      const f = e.dataTransfer.files[0];
      if (f) setFile(f);
    },
    []
  );

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!title || !course) return;
    onSubmit?.({ title, description, course, file });
    setStage("success");
    setTimeout(() => {
      setStage("idle");
      setFile(null);
      setTitle("");
      setDescription("");
      setCourse("");
      onClose();
    }, 1200);
  }, [title, description, course, file, onSubmit, onClose]);

  // GSAP success glow pulse
  useEffect(() => {
    if (stage !== "success") return;
    const tl = gsap.timeline();
    tl.to(".success-glow", { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" })
      .to(".success-glow", { opacity: 0, scale: 1.4, duration: 0.8, ease: "power2.in" }, "+=0.6");
    return () => {
      tl.kill();
    };
  }, [stage]);

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 30, scale: 0.95 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 30, scale: 0.95 }}
            transition={{
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md p-6"
          >
            <div className="relative isolate rounded-2xl border border-white/10 bg-card shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] overflow-hidden">
              {/* Header drag handle */}
              <div className="flex items-center justify-between border-b border-border/60 bg-white/5 px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  <h3 className="font-mono text-xs font-bold tracking-tight text-white uppercase">
                    Not Paylaş
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md p-2 text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X strokeWidth={1.8} className="h-5 w-5" />
                </button>
              </div>

              <div className="px-6 py-6">
                {stage === "idle" ? (
                  <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                    {/* Course */}
                    <div className="mb-4">
                      <label className="block font-mono text-[11px] font-semibold uppercase text-metric mb-1.5">
                        Ders Kodu
                      </label>
                      <select
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        className="w-full rounded-lg border border-border/60 bg-white/5 px-3 py-2.5 text-xs font-medium text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      >
                        <option value="">Ders seçiniz</option>
                        {["BİL101", "BİL103", "BİL104", "BİL121", "TBMAT111", "TBMAT112", "BİL203", "BİL204", "BİL212", "BİL214", "BİL215", "BİL225", "BİL304", "BİL305", "BİL306", "BİL308", "BİL309", "BİL311", "BİL313", "BİL401", "BİLSEÇ-402", "BİLSEÇ-404"].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* Title */}
                    <div className="mb-4">
                      <label className="block font-mono text-[11px] font-semibold uppercase text-metric mb-1.5">
                        Başlık
                      </label>
                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn. Veri Yapıları – AVL Ağaçları Özeti"
                        className="w-full rounded-lg border border-border/60 bg-white/5 px-3 py-2.5 text-xs font-medium text-white placeholder-metric/50 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      />
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                      <label className="block font-mono text-[11px] font-semibold uppercase text-metric mb-1.5">
                        Açıklama
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="Paylaşmak istediğiniz notun kısa özeti..."
                        className="w-full rounded-lg border border-border/60 bg-white/5 px-3 py-2.5 text-xs font-medium text-white placeholder-metric/50 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      />
                    </div>

                    {/* File drop zone */}
                    <div
                      ref={dropRef}
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById("submission-file-input")?.click()}
                      className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200 p-8 text-center group ${
                        (stage as string) === "dropping"
                          ? "border-accent/50 bg-accent/5"
                          : file
                            ? "border-accent bg-accent/10"
                            : "border-border/50 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2 pointer-events-none">
                        <Upload strokeWidth={1.75} className={`h-6 w-6 transition-colors duration-200 ${
                          (stage as string) === "dropping" ? "text-accent animate-pulse" : "text-metric group-hover:text-white"
                        }`} />
                        <span className={`font-mono text-xs font-medium transition-colors duration-200 ${
                          (stage as string) === "dropping" ? "text-accent" : "text-white"
                        }`}>
                          {(stage as string) === "dropping" ? "Bırakın..." : "Dosya sürükleyin veya tıklayın"}
                        </span>
                        <span className="font-mono text-[10px] text-metric/60">
                          PDF · DOC · MD · ZIP · Max 25 MB
                        </span>
                      </div>
                      <input
                        id="submission-file-input"
                        type="file"
                        onChange={handleFileInput}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.md,.zip,.txt"
                      />
                      {file && (
                        <div className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] text-accent">
                          <Paperclip strokeWidth={1.5} className="h-4 w-4" />
                          <span>{file.name}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setFile(null); }}
                            className="rounded p-1 text-metric/50 hover:text-red-400 transition-colors"
                          >
                            <X strokeWidth={1.6} className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </form>
                ) : (
                  // Success state
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="relative">
                      <div className="success-glow absolute inset-0 rounded-full bg-accent/20 blur-xl opacity-0 scale-0" />
                      <CheckCircle2 strokeWidth={2} className="h-12 w-12 text-emerald-500" />
                    </div>
                    <h3 className="mt-4 font-bold text-white">Başarılı</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Notunuz arşive eklendi. Teşekkür ederiz.
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      ref={submitRef as unknown as React.Ref<HTMLButtonElement>}
                      className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-black transition-colors duration-200 hover:opacity-90 active:scale-[0.97]"
                    >
                      <span>Yeni Not Ekle</span>
                      <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
