"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Bir Sorun Oluştu",
  message,
  onRetry,
  retryLabel = "Tekrar Dene",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/8 p-4 text-sm sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          strokeWidth={1.75}
          className="mt-0.5 h-5 w-5 shrink-0 text-primary"
        />
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-foreground">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {message}
          </p>
        </div>
      </div>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="shrink-0"
        >
          <RefreshCw strokeWidth={1.75} className="h-3.5 w-3.5" />
          <span>{retryLabel}</span>
        </Button>
      )}
    </div>
  );
}
