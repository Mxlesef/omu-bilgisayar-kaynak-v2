"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background/60 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-border/40 pt-8">
          <div className="flex items-center gap-2.5">
            <div className="relative shrink-0">
              <svg
                width="28"
                height="28"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
              >
                <rect width="36" height="36" rx="10" className="fill-white/10" />
                <path
                  d="M9 24.5V11.5L15 19L21 11.5V24.5"
                  stroke="#FAFAFA"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M24.5 14H28M24.5 18H27M24.5 22H28"
                  stroke="#FAFAFA"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                OMÜ BİLGİSAYAR KAYNAK
              </span>
              <span className="font-mono text-[10px] font-semibold text-metric uppercase tracking-tighter">
                Canlı Arşiv · Ondokuz Mayıs Üniversitesi
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 font-mono text-xs text-metric">
            <Link
              href="/"
              className="text-muted-foreground hover:text-white transition-colors"
            >
              Ana Sayfa
            </Link>
            <span className="h-3.5 w-px bg-white/10 self-center sm:self-auto" />
            <Link
              href="/sorular"
              className="text-muted-foreground hover:text-white transition-colors"
            >
              Soru Bankası
            </Link>
            <span className="h-3.5 w-px bg-white/10 self-center sm:self-auto" />
            <Link
              href="/katki"
              className="text-muted-foreground hover:text-white transition-colors"
            >
              Not Paylaş
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-white transition-colors"
              aria-label="GitHub"
            >
              github
            </a>
          </div>
        </div>
        <p className="mt-6 text-[10px] font-medium text-metric text-center">
          OMÜ Bilgisayar Mühendisliği Öğrenci Arşivi — Demo / Yerel Mod. Firebase yapılandırılmadığında
          tüm işlevler yerel olarak yürütülür.
        </p>
      </div>
    </footer>
  );
}
