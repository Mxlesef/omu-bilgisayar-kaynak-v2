"use client";

import React from "react";
import {
  BookOpen,
  FileText,
  GraduationCap,
  Landmark,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SOURCE_CATEGORY_META, type SourceCategory } from "@/types/curriculum";

interface SourceBadgeProps {
  category: SourceCategory;
  label?: string;
  compact?: boolean;
}

const ICONS: Record<SourceCategory, LucideIcon> = {
  "omu-notu": Landmark,
  "mit-ocw": GraduationCap,
  "ders-kitabi": BookOpen,
  "cikmis-soru": FileText,
  "akademik-makale": ScrollText,
  topluluk: Users,
};

export function SourceBadge({
  category,
  label,
  compact = false,
}: SourceBadgeProps) {
  const safeCategory: SourceCategory =
    category in SOURCE_CATEGORY_META ? category : "topluluk";
  const meta = SOURCE_CATEGORY_META[safeCategory];
  const Icon = ICONS[safeCategory];

  return (
    <span
      title={meta.description}
      className={`inline-flex items-center gap-1.5 rounded-md border font-mono font-medium leading-none tracking-tight ${
        compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-[11.5px]"
      } ${meta.badgeClass}`}
    >
      <Icon
        strokeWidth={1.75}
        className={compact ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0"}
      />
      <span>{label || (compact ? meta.shortLabel : meta.label)}</span>
    </span>
  );
}
