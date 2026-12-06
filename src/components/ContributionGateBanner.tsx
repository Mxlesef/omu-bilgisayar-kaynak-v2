"use client";

import React, { useState } from "react";
import { Ban, CheckCircle2, LogIn, Mail, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  BANNED_USER_MESSAGE,
  UNVERIFIED_EMAIL_MESSAGE,
} from "@/lib/omu-auth";
import { AuthModal } from "./AuthModal";

interface ContributionGateBannerProps {
  children: React.ReactNode;
  actionLabel?: string;
}

export function ContributionGateBanner({
  children,
  actionLabel = "not paylaşmak, yorum yapmak ve kaynak linki eklemek",
}: ContributionGateBannerProps) {
  const {
    user,
    canContribute,
    contributionBlockReason,
    resendVerificationEmail,
    refreshAuthUser,
  } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [resent, setResent] = useState(false);
  const [checking, setChecking] = useState(false);

  if (canContribute) {
    return <>{children}</>;
  }

  const handleResend = async () => {
    await resendVerificationEmail();
    setResent(true);
    setTimeout(() => setResent(false), 3000);
  };

  const handleRefresh = async () => {
    setChecking(true);
    try {
      await refreshAuthUser();
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      {contributionBlockReason === "banned" && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-primary"
        >
          <div className="flex items-start gap-3">
            <Ban strokeWidth={1.75} className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h3 className="font-semibold">Hesap Kısıtlı</h3>
              <p className="mt-1 text-xs leading-relaxed">
                {BANNED_USER_MESSAGE}
              </p>
            </div>
          </div>
        </div>
      )}

      {contributionBlockReason === "unverified" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-5 text-sm text-amber-900 dark:text-amber-100"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Mail
                strokeWidth={1.75}
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
              />
              <div>
                <h3 className="font-semibold">{UNVERIFIED_EMAIL_MESSAGE}</h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-800/85 dark:text-amber-200/85">
                  <strong>{user?.email}</strong> hesabınız henüz doğrulanmadı.{" "}
                  {actionLabel} için e-posta doğrulaması gerekir.
                </p>
                {resent && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                    Doğrulama bağlantısı tekrar gönderildi.
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResend}
                className="h-10 cursor-pointer rounded-lg border border-amber-500/40 bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tekrar Gönder
              </button>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={checking}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-amber-700 px-3 text-xs font-semibold text-white hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-amber-500 dark:text-zinc-950"
              >
                <RefreshCw
                  strokeWidth={1.75}
                  className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
                />
                <span>Doğrulamayı Kontrol Et</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {contributionBlockReason === "unauthenticated" && (
        <div className="rounded-xl border border-border/70 bg-muted/40 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                OMÜ Öğrenci Girişi Gerekli
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Bu derse {actionLabel} için{" "}
                <code className="font-mono text-primary">@stu.omu.edu.tr</code>{" "}
                veya <code className="font-mono text-primary">@omu.edu.tr</code>{" "}
                uzantılı OMÜ hesabınızla giriş yapmalısınız.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogIn strokeWidth={1.75} className="h-4 w-4" />
              <span>OMÜ Hesabıyla Giriş Yap</span>
            </button>
          </div>
        </div>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
