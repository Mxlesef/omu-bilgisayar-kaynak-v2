"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMagneticCursor } from "@/hooks/useMagneticCursor";
import {
  BookOpen,
  ClipboardCheck,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  User,
  X,
  Play,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { CommandSearchModal } from "@/components/CommandSearchModal";
import { AuthModal } from "@/components/AuthModal";
import { SubmissionModal } from "@/components/workspace/SubmissionModal";

const BASE_NAV_LINKS = [
  { href: "/", label: "Müfredat", icon: BookOpen },
  { href: "/sorular", label: "Soru Bankası", icon: ClipboardCheck },
  { href: "/takip", label: "Çalışma Takibi", icon: Play },
  { href: "/katki", label: "Katkı", icon: ShieldAlert },
];

export function SpatialNavbar() {
  const [pathname, setPathname] = useState<string>("");
  useEffect(() => {
    setPathname(typeof window !== "undefined" ? window.location.pathname : "");
  }, []);
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin, signOut } = useAuth();
  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { href: "/admin", label: "Admin", icon: ShieldAlert }]
    : BASE_NAV_LINKS;
  const shouldReduceMotion = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shareRef = useMagneticCursor({ strength: 0.5, scale: 1.08 });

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
      <header className="no-print sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-[12px]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand lockup — animated CANLI ARŞİV status badge */}
          <Link
            href="/"
            className="flex min-w-0 cursor-pointer items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            onMouseEnter={() => {}}
          >
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-[10px] border border-border/40 bg-card/60 backdrop-blur-md blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 group" />
              <svg
                width="32"
                height="32"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0 relative z-10"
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
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                  OMÜ BİLGİSAYAR
                </span>
                <span className="flex h-6 items-center justify-center rounded border border-border/50 bg-white/5 px-2 font-mono text-[10px] font-semibold text-white uppercase tracking-tighter">
                  Canlı Arşiv
                </span>
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="font-mono text-[9px] font-medium text-metric tracking-tighter">
                  OMÜ · BİL-CENG · ARŞİV
                </span>
                <span className="h-2 w-px bg-white/10 mx-1" />
                <span className="font-mono text-[9px] font-medium text-accent tracking-tighter">KAYNAK</span>
              </div>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => {
              const active = activeFor(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative isolate inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "bg-white/5 text-white"
                      : "text-muted-foreground hover:text-white hover:bg-white/5"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId={shouldReduceMotion ? undefined : "nav-pill"}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="absolute inset-0 z-0 rounded-lg border border-white/10 bg-white/5"
                    />
                  )}
                  <Icon strokeWidth={1.75} className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Hızlı arama"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border/60 bg-white/5 px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 lg:h-9"
            >
              <Search strokeWidth={1.75} className="h-4 w-4" />
              <span className="hidden sm:inline">Ara</span>
              <kbd className="hidden rounded border border-white/10 bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground md:inline-block">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border/60 bg-white/5 text-white transition-colors duration-150 hover:bg-white/10 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 lg:h-9 lg:w-9"
            >
              {theme === "dark" ? (
                <Sun strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <Moon strokeWidth={1.75} className="h-4 w-4" />
              )}
            </button>

            {/* Magnetic NOT PAYLAŞ button */}
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              ref={shareRef as unknown as React.Ref<HTMLButtonElement>}
              className="relative inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border/60 bg-card px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 group"
            >
              <span className="relative z-10">Not Paylaş</span>
              <span className="relative z-10">+</span>
              <div className="specular-glare absolute inset-0 rounded-lg pointer-events-none" />
            </button>

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href={isAdmin ? "/admin" : "/takip"}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border/60 bg-card px-2.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <User strokeWidth={1.75} className="h-3.5 w-3.5 text-accent" />
                  <span className="max-w-[120px] truncate">{user.displayName}</span>
                  {!user.emailVerified && (
                    <span className="rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                      Doğrula
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  aria-label="Çıkış yap"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border/60 bg-card text-white transition-colors duration-150 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <LogOut strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-black transition-colors duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
              >
                <User strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>Giriş Yap</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Menüyü aç veya kapat"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border/60 bg-card text-white transition-colors duration-150 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 lg:hidden"
            >
              {mobileOpen ? (
                <X strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <Menu strokeWidth={1.75} className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="border-t border-border bg-background/80 px-4 py-3 backdrop-blur-md lg:hidden"
            >
              <nav aria-label="Mobil menü" className="mx-auto max-w-7xl space-y-1">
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
                          ? "bg-white/5 text-white"
                          : "text-white hover:bg-white/5"
                      }`}
                    >
                      <Icon strokeWidth={1.75} className="h-4 w-4 text-white" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {!user ? (
                  <button
                    type="button"
                    onClick={() => { setMobileOpen(false); setAuthOpen(true); }}
                    className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-black"
                  >
                    <User strokeWidth={1.75} className="h-4 w-4" />
                    <span>Giriş Yap</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setMobileOpen(false); signOut(); }}
                    className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border/60 px-3 text-sm font-medium text-white"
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

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
