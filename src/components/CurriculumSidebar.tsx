"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";
import { useStudy } from "@/context/StudyContext";

interface CurriculumSidebarProps {
  activeSlug: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const YEAR_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: "1. Sınıf",
  2: "2. Sınıf",
  3: "3. Sınıf",
  4: "4. Sınıf",
};

function SidebarContent({
  activeSlug,
  onSelect,
}: {
  activeSlug: string;
  onSelect?: () => void;
}) {
  const { courses } = useStudy();
  const [query, setQuery] = useState("");
  const activeCourse = courses.find(
    (c) => c.slug === activeSlug || c.id === activeSlug
  );
  const [openYears, setOpenYears] = useState<Record<number, boolean>>({
    1: true,
    2: activeCourse?.year === 2,
    3: activeCourse?.year === 3,
    4: activeCourse?.year === 4,
  });

  const grouped = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const years: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
    return years
      .map((y) => {
        const list = courses
          .filter((c) => c.year === y)
          .filter((c) => {
            if (!q) return true;
            return (
              c.code.toLocaleLowerCase("tr-TR").includes(q) ||
              c.name.toLocaleLowerCase("tr-TR").includes(q)
            );
          })
          .sort(
            (a, b) =>
              a.semester - b.semester || a.code.localeCompare(b.code, "tr-TR")
          );
        return { year: y, items: list };
      })
      .filter((g) => g.items.length > 0);
  }, [courses, query]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground">
          Müfredat Gezgini
        </span>
        <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
          1.–4. Sınıf
        </span>
      </div>

      <div className="relative">
        <Search
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ders ara..."
          aria-label="Müfredat kenar çubuğunda ders ara"
          className="h-10 w-full rounded-lg border border-border/70 bg-muted/40 pr-3 pl-8 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none lg:h-9"
        />
      </div>

      <div className="space-y-2">
        {grouped.map((group) => {
          const expanded = query.trim().length > 0 || openYears[group.year];
          return (
            <div
              key={group.year}
              className="border-t border-border/60 pt-2 first:border-t-0 first:pt-0"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenYears((prev) => ({
                    ...prev,
                    [group.year]: !prev[group.year],
                  }))
                }
                className="flex h-9 w-full cursor-pointer items-center justify-between rounded-md px-1 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{YEAR_LABELS[group.year]}</span>
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    expanded ? "rotate-180" : ""
                  }`}
                />
              </button>

              {expanded && (
                <div className="mt-1 space-y-0.5">
                  {group.items.map((course) => {
                    const isCurrent =
                      course.slug === activeSlug || course.id === activeSlug;
                    return (
                      <Link
                        key={course.id}
                        href={`/ders/${course.slug}`}
                        onClick={onSelect}
                        className={`flex min-h-9 items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isCurrent
                            ? "border border-primary/25 bg-primary/10 font-semibold text-primary"
                            : "text-foreground/85 hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <span className="w-16 shrink-0 font-mono text-[10.5px] font-semibold">
                          {course.code}
                        </span>
                        <span className="min-w-0 truncate">{course.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CurriculumSidebar({
  activeSlug,
  mobileOpen = false,
  onCloseMobile,
}: CurriculumSidebarProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Desktop Sticky w-64 Rail */}
      <div className="hidden lg:block">
        <div className="rounded-xl border border-border/70 bg-card p-4 shadow-surface">
          <SidebarContent activeSlug={activeSlug} />
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs lg:hidden"
            onClick={onCloseMobile}
          >
            <motion.div
              initial={shouldReduceMotion ? undefined : { x: "-100%" }}
              animate={shouldReduceMotion ? undefined : { x: 0 }}
              exit={shouldReduceMotion ? undefined : { x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="h-full w-80 max-w-[85vw] overflow-y-auto border-r border-border bg-card p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
                <span className="text-sm font-semibold tracking-tight text-foreground">
                  Ders Listesi
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Menüyü kapat"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>
              <SidebarContent
                activeSlug={activeSlug}
                onSelect={onCloseMobile}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
