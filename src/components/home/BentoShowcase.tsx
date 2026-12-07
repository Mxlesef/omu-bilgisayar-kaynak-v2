"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  FileDown,
  Link2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { SPRING_DEFAULT, VIEWPORT_ONCE } from "@/lib/motion";

interface BentoShowcaseProps {
  completedCount: number;
  topicsCount: number;
  overallPct: number;
}

export function BentoShowcase({
  completedCount,
  topicsCount,
  overallPct,
}: BentoShowcaseProps) {
  const ratio = Math.min(1, Math.max(0, overallPct / 100));
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="border-y border-border bg-card/40 py-16">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={SPRING_DEFAULT}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <div className="meta-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              PLATFORM MİMARİSİ
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
              Çalışma Akışı İçin Tasarlandı.
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
            Her modül hızlı okuma, formül netliği ve sıfır maliyetli bulut
            paylaşımı için standartlaştırıldı.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {/* Card 1 (2 cols): Multi-source & KaTeX */}
          <div className="surface-tactile flex flex-col justify-between rounded-2xl p-6 md:col-span-2">
            <div>
              <div className="flex items-center gap-2 text-accent">
                <BookOpen strokeWidth={1.75} className="h-4 w-4" />
                <span className="meta-mono text-[11px] font-semibold uppercase tracking-wider">
                  Çoklu Akademik Kaynak
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                KaTeX Formül ve Çoklu Dil Kod Motoru
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Matematiksel ispatlar, Big-O karmaşıklık analizleri ve Ruby/C/SQL
                kod blokları tek tipografik standartta sunulur.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 meta-mono text-[11px]">
              <span className="rounded-md border border-border bg-surface-0 px-2.5 py-1 text-foreground">
                $O(n \log n)$
              </span>
              <span className="rounded-md border border-border bg-surface-0 px-2.5 py-1 text-foreground">
                MIT OCW 6.006
              </span>
              <span className="rounded-md border border-border bg-surface-0 px-2.5 py-1 text-foreground">
                CLRS · Silberschatz
              </span>
            </div>
          </div>

          {/* Card 2 (1 col): A4 PDF Studio */}
          <div className="surface-tactile flex flex-col justify-between rounded-2xl p-6 md:col-span-1">
            <div>
              <div className="flex items-center gap-2 text-accent">
                <FileDown strokeWidth={1.75} className="h-4 w-4" />
                <span className="meta-mono text-[11px] font-semibold uppercase tracking-wider">
                  PDF Stüdyo
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                Tek Tıkla A4 Çıktı
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Tarayıcı içinde vektörel/yüksek DPI A4 PDF üretimi; sunucu
                depolaması gerektirmez.
              </p>
            </div>
            <div className="mt-4 rounded-xl border border-border bg-surface-0 p-3 meta-mono text-[11px] text-muted-foreground">
              210mm × 297mm · Print-Ready Light
            </div>
          </div>

          {/* Card 3 (1 col): OMU Auth + Reporting */}
          <div className="surface-tactile flex flex-col justify-between rounded-2xl p-6 md:col-span-1">
            <div>
              <div className="flex items-center gap-2 text-accent">
                <ShieldCheck strokeWidth={1.75} className="h-4 w-4" />
                <span className="meta-mono text-[11px] font-semibold uppercase tracking-wider">
                  OMÜ Güvenlik
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                Doğrulanmış Topluluk
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Yalnızca <code className="font-mono">@stu.omu.edu.tr</code> ve{" "}
                <code className="font-mono">@omu.edu.tr</code>; 3 raporla
                otomatik gizleme.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between meta-mono text-[11px] text-emerald-400">
              <span>E-posta Doğrulamalı</span>
              <span>Spark + CSP</span>
            </div>
          </div>

          {/* Card 4 (2 cols): Rich Markdown + Cloud HTTPS Links */}
          <div className="surface-tactile flex flex-col justify-between rounded-2xl p-6 md:col-span-2">
            <div>
              <div className="flex items-center gap-2 text-accent">
                <Link2 strokeWidth={1.75} className="h-4 w-4" />
                <span className="meta-mono text-[11px] font-semibold uppercase tracking-wider">
                  Paylaşım Katmanı
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                Zengin Markdown &amp; Güvenli HTTPS Kaynaklar
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Ders notu yazın veya Google Drive, OneDrive, GitHub ve Notion
                üzerindeki dokümanları güvenli bağlantı doğrulamasıyla ekleyin.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <div className="flex flex-wrap gap-1.5 meta-mono text-[11px] text-muted-foreground">
                <span className="rounded border border-border bg-surface-0 px-2 py-0.5">
                  Google Drive
                </span>
                <span className="rounded border border-border bg-surface-0 px-2 py-0.5">
                  OneDrive
                </span>
                <span className="rounded border border-border bg-surface-0 px-2 py-0.5">
                  GitHub
                </span>
                <span className="rounded border border-border bg-surface-0 px-2 py-0.5">
                  Notion
                </span>
              </div>
              <Link
                href="/katki?sekme=link"
                className="inline-flex h-9 items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                <span>Kaynak Ekle</span>
                <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 5 (2 cols): Study Progress */}
          <div className="surface-tactile flex flex-col justify-between rounded-2xl p-6 md:col-span-2">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-accent">
                  <TrendingUp strokeWidth={1.75} className="h-4 w-4" />
                  <span className="meta-mono text-[11px] font-semibold uppercase tracking-wider">
                    Çalışma Takibi
                  </span>
                </div>
                <span className="meta-mono text-xs font-semibold text-foreground">
                  {completedCount}/{topicsCount} (%{overallPct})
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                Kişisel İlerleme &amp; Sınav Geçmişi
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Tamamlanan bölümleri, yer imlerini ve çözdüğünüz soruları
                hesabınızla senkronize tutun.
              </p>
            </div>
            <div className="mt-4 space-y-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full origin-left rounded-full bg-accent transition-transform duration-500"
                  style={{ transform: `scaleX(${ratio})` }}
                />
              </div>
              <div className="flex justify-end">
                <Link
                  href="/takip"
                  className="inline-flex h-8 items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Takip Paneline Git</span>
                  <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
