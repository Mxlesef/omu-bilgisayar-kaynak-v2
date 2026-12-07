"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMagneticCursor } from "@/hooks/useMagneticCursor";
import {
  BookOpen,
  ClipboardCheck,
  LogOut,
  Menu,
  Play,
  Plus,
  Search,
  ShieldAlert,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CommandSearchModal } from "@/components/CommandSearchModal";
import { AuthModal } from "@/components/AuthModal";
import { SubmissionModal } from "@/components/workspace/SubmissionModal";
import { SPRING_TACTILE } from "@/lib/motion";

const BASE_NAV_LINKS = [
  { href: "/", label: "Kitaplık", icon: BookOpen },
  { href: "/sorular", label: "Soru Bankası", icon: ClipboardCheck },
  { href: "/takip", label: "Takip", icon: Play },
  { href: "/katki", label: "Katkı", icon: ShieldAlert },
];

function SpatialNavbarInner() {
  const pathname = usePathname() ?? "";
  const { user, isAdmin, signOut } = useAuth();
  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { href: "/admin", label: "Admin", icon: ShieldAlert }]
    : BASE_NAV_LINKS;
  const shouldReduceMotion = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shareRef = useMagneticCursor({ strength: 0.4, scale: 1.04 });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeFor = (item: { href: string }) =>
    item.href === "/"
      ? pathname === "/" || pathname.startsWith("/ders/")
      : pathname.startsWith(item.href);

  return (
    <>
      <header className="no-print sticky top-0 z-50 border-b border-border bg-surface-0/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Stüdyo Marka Kimliği */}
          <Link
            href="/"
            className="flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:outline-none"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-card meta-mono text-xs font-bold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              O/C
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-foreground">
              OMÜ <span className="text-metric">{"//"}</span> CENG
            </span>
            <span className="hidden rounded border border-accent/35 bg-accent/10 px-1.5 py-0.5 meta-mono text-[10px] font-bold text-accent sm:inline-flex">
              v2
            </span>
          </Link>

          {/* Masaüstü Navigasyon */}
          <nav
            aria-label="Ana menü"
            className="hidden items-center gap-1 lg:flex"
          >
            {navLinks.map((item) => {
              const active = activeFor(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative isolate inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId={shouldReduceMotion ? undefined : "nav-pill"}
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 z-0 rounded-lg border border-border-strong bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    />
                  )}
                  <Icon strokeWidth={1.75} className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sağ Kontroller */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Hızlı arama"
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:text-foreground"
            >
              <Search strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ara</span>
              <kbd className="hidden rounded border border-border bg-surface-0 px-1.5 py-0.5 meta-mono text-[10px] text-metric md:inline-block">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              ref={shareRef as unknown as React.Ref<HTMLButtonElement>}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-card px-3 text-xs font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-150 hover:border-accent/60 hover:text-accent"
            >
              <span>Not Paylaş</span>
              <Plus strokeWidth={2} className="h-3.5 w-3.5 text-accent" />
            </button>

            {user ? (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  href={isAdmin ? "/admin" : "/takip"}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-border-strong"
                >
                  <User strokeWidth={1.75} className="h-3.5 w-3.5 text-accent" />
                  <span className="max-w-[110px] truncate">
                    {user.displayName}
                  </span>
                  {!user.emailVerified && (
                    <span className="rounded bg-accent/15 px-1.5 py-0.5 meta-mono text-[10px] font-semibold text-accent">
                      Doğrula
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  aria-label="Çıkış yap"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:text-foreground"
                >
                  <LogOut strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity duration-150 hover:opacity-90 active:scale-[0.98] sm:inline-flex"
              >
                <User strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>Giriş Yap</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Menüyü aç veya kapat"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors duration-150 hover:border-border-strong lg:hidden"
            >
              {mobileOpen ? (
                <X strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <Menu strokeWidth={1.75} className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobil Çekmece */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={SPRING_TACTILE}
              className="border-t border-border bg-surface-0/95 px-4 py-3 backdrop-blur-md lg:hidden"
            >
              <nav
                aria-label="Mobil menü"
                className="mx-auto max-w-7xl space-y-1"
              >
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  const active = activeFor(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "border border-border bg-card text-foreground"
                          : "text-muted-foreground hover:bg-card hover:text-foreground"
                      }`}
                    >
                      <Icon strokeWidth={1.75} className="h-4 w-4 text-accent" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {!user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setAuthOpen(true);
                    }}
                    className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground"
                  >
                    <User strokeWidth={1.75} className="h-4 w-4" />
                    <span>Giriş Yap</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      signOut();
                    }}
                    className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground"
                  >
                    <LogOut strokeWidth={1.75} className="h-4 w-4" />
                    <span>Çıkış Yap ({user.displayName})</span>
                  </button>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <SubmissionModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}

export function SpatialNavbar() {
  return (
    <Suspense
      fallback={
        <header className="no-print sticky top-0 z-50 h-14 border-b border-border bg-surface-0/85 backdrop-blur-md" />
      }
    >
      <SpatialNavbarInner />
    </Suspense>
  );
}
