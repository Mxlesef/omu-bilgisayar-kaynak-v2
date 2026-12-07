"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="no-print border-t border-border bg-surface-0/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-card meta-mono text-xs font-bold text-foreground">
              O/C
            </span>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold tracking-tight text-foreground">
                OMÜ BİLGİSAYAR KAYNAK
              </div>
              <div className="mt-0.5 meta-mono text-[10px] uppercase tracking-wider text-metric">
                Ondokuz Mayıs Üniversitesi · Bilgisayar Mühendisliği Arşivi
              </div>
            </div>
          </div>

          <nav
            aria-label="Alt bilgi bağlantıları"
            className="flex flex-wrap items-center gap-4 meta-mono text-xs"
          >
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Kitaplık
            </Link>
            <span className="h-3.5 w-px bg-border" />
            <Link
              href="/sorular"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Soru Bankası
            </Link>
            <span className="h-3.5 w-px bg-border" />
            <Link
              href="/takip"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Çalışma Takibi
            </Link>
            <span className="h-3.5 w-px bg-border" />
            <Link
              href="/katki"
              className="text-accent transition-colors hover:underline"
            >
              Katkı &amp; PR
            </Link>
          </nav>
        </div>

        <p className="mt-8 border-t border-border pt-5 text-center meta-mono text-[10.5px] text-metric">
          OMÜ Bilgisayar Mühendisliği Açık Öğrenci Arşivi — Fork &amp; PR ile
          katkı desteklenir.
        </p>
      </div>
    </footer>
  );
}
