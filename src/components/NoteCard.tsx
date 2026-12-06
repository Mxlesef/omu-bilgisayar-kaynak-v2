"use client";

import React from "react";
import {
  ArrowUpRight,
  Calendar,
  Flag,
  Link2,
  ThumbsUp,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCommunity } from "@/context/CommunityContext";
import {
  detectResourceProvider,
  isSafeHttpsUrl,
  RESOURCE_PROVIDER_META,
} from "@/lib/resource-links";
import type { CommunityNote } from "@/types/community";
import { MarkdownRenderer } from "./MarkdownRenderer";
import type { ReportTargetPayload } from "./ReportModal";

interface NoteCardProps {
  note: CommunityNote;
  onReport: (payload: ReportTargetPayload) => void;
}

export function NoteCard({ note, onReport }: NoteCardProps) {
  const { user, canContribute } = useAuth();
  const { toggleHelpful, hasUserReported } = useCommunity();

  const isHelpful = Boolean(user && note.helpfulBy.includes(user.uid));
  const alreadyReported = hasUserReported("note", note.id);
  const formattedDate = new Date(note.createdAt).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const safeResourceUrl =
    note.resourceUrl && isSafeHttpsUrl(note.resourceUrl)
      ? note.resourceUrl
      : null;
  const providerMeta = safeResourceUrl
    ? RESOURCE_PROVIDER_META[detectResourceProvider(safeResourceUrl)]
    : null;

  return (
    <article className="rounded-2xl border border-border/70 bg-card p-5 shadow-surface transition-colors duration-150">
      {/* Top Meta & Report Button */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border/70 bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
            {note.courseCode}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <User strokeWidth={1.75} className="h-3.5 w-3.5 text-muted-foreground" />
            {note.authorName}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-muted-foreground">
            <Calendar strokeWidth={1.75} className="h-3.5 w-3.5" />
            {formattedDate}
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            onReport({
              targetId: note.id,
              targetType: "note",
              courseId: note.courseId,
              courseCode: note.courseCode,
              targetTitle: note.title,
              targetPreview: note.content.slice(0, 180),
              targetAuthorId: note.authorId,
              targetAuthorName: note.authorName,
            })
          }
          title={alreadyReported ? "Bu notu bildirdiniz" : "Bildir / Raporla"}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            alreadyReported
              ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              : "border-border/70 text-muted-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          <Flag strokeWidth={1.75} className="h-3.5 w-3.5" />
          <span>{alreadyReported ? "Bildirildi" : "Bildir / Raporla"}</span>
        </button>
      </div>

      {/* Title & Body */}
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
        {note.title}
      </h3>
      <div className="mt-2 text-sm">
        <MarkdownRenderer content={note.content} />
      </div>

      {safeResourceUrl && providerMeta && (
        <div className="mt-4">
          <a
            href={safeResourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3.5 text-xs font-semibold text-primary transition-colors duration-150 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Link2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
            <span>Harici Kaynağı Aç ({providerMeta.buttonSuffix})</span>
            <ArrowUpRight strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>
      )}

      {/* Bottom Helpful Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <button
          type="button"
          onClick={async () => {
            try {
              await toggleHelpful({ targetType: "note", targetId: note.id });
            } catch {
              // Permission enforced by Firestore rules
            }
          }}
          disabled={!canContribute}
          className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 ${
            isHelpful
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-border/70 bg-muted/50 text-foreground hover:bg-muted"
          }`}
        >
          <ThumbsUp strokeWidth={1.75} className="h-3.5 w-3.5" />
          <span>Faydalı Buldum</span>
          <span className="font-mono tabular-nums">
            ({note.helpfulBy.length})
          </span>
        </button>

        {!canContribute && (
          <span className="text-[11px] text-muted-foreground">
            Beğenmek için doğrulanmış OMÜ girişi gerekir
          </span>
        )}
      </div>
    </article>
  );
}
