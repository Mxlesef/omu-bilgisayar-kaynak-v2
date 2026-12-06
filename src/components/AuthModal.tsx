"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Cloud,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isValidOmuEmail, OMU_DOMAIN_ERROR_MESSAGE } from "@/lib/omu-auth";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const {
    isFirebaseReady,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    signInDemoStudent,
    resendVerificationEmail,
  } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verificationSentTo, setVerificationSentTo] = useState<string | null>(
    null
  );
  const [resentNotice, setResentNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setError(null);
    setVerificationSentTo(null);
    setResentNotice(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidOmuEmail(email)) {
      setError(OMU_DOMAIN_ERROR_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
        resetAndClose();
      } else {
        const res = await registerWithEmail(
          name || "OMÜ Öğrencisi",
          email,
          password
        );
        if (res.verificationSent) {
          setVerificationSentTo(email.trim());
        } else {
          resetAndClose();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giriş yapılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      resetAndClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Google ile giriş başarısız."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerificationEmail();
      setResentNotice(true);
      setTimeout(() => setResentNotice(false), 3000);
    } catch {
      // Ignore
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
          aria-label="OMÜ Hesap Girişi"
          onClick={resetAndClose}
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
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                  <ShieldCheck strokeWidth={1.75} className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    {verificationSentTo
                      ? "E-posta Doğrulaması Gerekli"
                      : mode === "login"
                        ? "OMÜ Öğrenci Girişi"
                        : "OMÜ Hesabı Oluştur"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Yalnızca @stu.omu.edu.tr ve @omu.edu.tr adresleri
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Kapat"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>

            {verificationSentTo ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-100">
                  <div className="flex items-start gap-2.5">
                    <Mail
                      strokeWidth={1.75}
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
                    />
                    <div>
                      <p className="font-semibold">
                        Doğrulama bağlantısı gönderildi
                      </p>
                      <p className="mt-1 leading-relaxed">
                        <strong>{verificationSentTo}</strong> adresinize gönderilen
                        bağlantıyı doğrulamadan not ekleyemez, yorum
                        yazamazsınız.
                      </p>
                    </div>
                  </div>
                </div>

                {resentNotice && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
                    <span>Doğrulama e-postası yeniden gönderildi.</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleResend}
                    className="h-10 flex-1 cursor-pointer rounded-xl border border-border/70 bg-muted/50 px-3 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    Bağlantıyı Tekrar Gönder
                  </button>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="h-10 flex-1 cursor-pointer rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
                  >
                    Anladım, Devam Et
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-4 grid grid-cols-2 rounded-xl bg-muted p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError(null);
                    }}
                    className={`h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors duration-150 ${
                      mode === "login"
                        ? "bg-card text-foreground shadow-surface"
                        : "text-muted-foreground"
                    }`}
                  >
                    Giriş Yap
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError(null);
                    }}
                    className={`h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors duration-150 ${
                      mode === "register"
                        ? "bg-card text-foreground shadow-surface"
                        : "text-muted-foreground"
                    }`}
                  >
                    Kayıt Ol
                  </button>
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-3.5"
                >
                  {mode === "register" && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="auth-name"
                        className="text-xs font-medium text-foreground"
                      >
                        Ad Soyad
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Örn: Selin Karahan"
                        className="h-10 w-full rounded-xl border border-border/70 bg-muted/40 px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="auth-email"
                      className="text-xs font-medium text-foreground"
                    >
                      OMÜ E-posta Adresi
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="23060101@stu.omu.edu.tr"
                      className="h-10 w-full rounded-xl border border-border/70 bg-muted/40 px-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="auth-pass"
                      className="text-xs font-medium text-foreground"
                    >
                      Şifre
                    </label>
                    <input
                      id="auth-pass"
                      type="password"
                      required
                      minLength={6}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="En az 6 karakter"
                      className="h-10 w-full rounded-xl border border-border/70 bg-muted/40 px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs font-medium text-primary"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                  >
                    {mode === "login" ? (
                      <>
                        <LogIn strokeWidth={1.75} className="h-4 w-4" />
                        Giriş Yap
                      </>
                    ) : (
                      <>
                        <UserPlus strokeWidth={1.75} className="h-4 w-4" />
                        Doğrulamalı Hesap Oluştur
                      </>
                    )}
                  </button>
                </form>

                {isFirebaseReady ? (
                  <>
                    <div className="my-4 flex items-center gap-3">
                      <div className="h-px flex-1 bg-border" />
                      <span className="font-mono text-[11px] text-muted-foreground">
                        VEYA
                      </span>
                      <div className="h-px flex-1 bg-border" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogle}
                      disabled={submitting}
                      className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted active:scale-[0.98]"
                    >
                      <Cloud strokeWidth={1.75} className="h-4 w-4 text-muted-foreground" />
                      OMÜ Google Hesabı ile Devam Et
                    </button>
                  </>
                ) : process.env.NODE_ENV !== "production" ? (
                  <div className="mt-5 border-t border-border/70 pt-4">
                    <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                      Hızlı Test Oturumları (Yerel Mod)
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => {
                          signInDemoStudent({
                            role: "student",
                            emailVerified: true,
                          });
                          resetAndClose();
                        }}
                        className="h-9 cursor-pointer rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        Doğrulanmış Öğrenci
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          signInDemoStudent({
                            role: "student",
                            email: "yeni@stu.omu.edu.tr",
                            emailVerified: false,
                          });
                          resetAndClose();
                        }}
                        className="h-9 cursor-pointer rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 text-[11px] font-semibold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
                      >
                        Doğrulanmamış
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          signInDemoStudent({
                            role: "admin",
                            emailVerified: true,
                          });
                          resetAndClose();
                        }}
                        className="h-9 cursor-pointer rounded-xl border border-primary/30 bg-primary/10 px-2.5 text-[11px] font-semibold text-primary hover:bg-primary/20"
                      >
                        Admin Moderatör
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
