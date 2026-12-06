"use client";

import React from "react";

export function NoteCardSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-label="İçerikler yükleniyor">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-surface"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="skeleton-shimmer h-5 w-16 rounded-md bg-muted" />
              <div className="skeleton-shimmer h-4 w-28 rounded-md bg-muted" />
            </div>
            <div className="skeleton-shimmer h-8 w-24 rounded-lg bg-muted" />
          </div>
          <div className="skeleton-shimmer mt-4 h-6 w-2/3 rounded-lg bg-muted" />
          <div className="mt-3 space-y-2">
            <div className="skeleton-shimmer h-3.5 w-full rounded bg-muted" />
            <div className="skeleton-shimmer h-3.5 w-5/6 rounded bg-muted" />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3">
            <div className="skeleton-shimmer h-8 w-36 rounded-lg bg-muted" />
            <div className="skeleton-shimmer h-5 w-24 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminTableSkeleton() {
  return (
    <div className="space-y-4" aria-label="Moderasyon verileri yükleniyor">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-border/70 bg-card p-5"
          >
            <div className="skeleton-shimmer h-3.5 w-24 rounded bg-muted" />
            <div className="skeleton-shimmer mt-3 h-7 w-12 rounded bg-muted" />
          </div>
        ))}
      </div>
      <NoteCardSkeleton count={3} />
    </div>
  );
}
