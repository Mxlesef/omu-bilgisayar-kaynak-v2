"use client";

import React from "react";
import { FolderOpen, PlusCircle } from "lucide-react";
import { Button } from "./Button";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = "Henüz Paylaşım Yok",
  description = "Bu derse henüz kaynak eklenmemiş, ilk paylaşımı sen yap!",
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-10 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-card text-primary">
        <FolderOpen strokeWidth={1.75} className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" className="mt-4">
          <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
          <span>{actionLabel}</span>
        </Button>
      )}
    </div>
  );
}
