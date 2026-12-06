"use client";

import React from "react";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Italic,
  List,
  Pencil,
  Sigma,
  Table,
  type LucideIcon,
} from "lucide-react";

interface MarkdownToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (next: string) => void;
  previewMode?: boolean;
  onTogglePreview?: () => void;
  showPreviewToggle?: boolean;
}

type FormatAction = {
  id: string;
  label: string;
  icon: LucideIcon;
  prefix: string;
  suffix: string;
  placeholder: string;
  block?: boolean;
};

const FORMAT_ACTIONS: FormatAction[] = [
  {
    id: "heading",
    label: "Başlık",
    icon: Heading2,
    prefix: "## ",
    suffix: "",
    placeholder: "Alt Başlık",
    block: true,
  },
  {
    id: "bold",
    label: "Kalın",
    icon: Bold,
    prefix: "**",
    suffix: "**",
    placeholder: "kalın metin",
  },
  {
    id: "italic",
    label: "İtalik",
    icon: Italic,
    prefix: "*",
    suffix: "*",
    placeholder: "italik metin",
  },
  {
    id: "list",
    label: "Liste",
    icon: List,
    prefix: "- ",
    suffix: "",
    placeholder: "Liste maddesi",
    block: true,
  },
  {
    id: "code",
    label: "Kod Bloğu",
    icon: Code2,
    prefix: "```c\n",
    suffix: "\n```",
    placeholder: "// kod örneği",
    block: true,
  },
  {
    id: "latex",
    label: "LaTeX Formül",
    icon: Sigma,
    prefix: "$$\n",
    suffix: "\n$$",
    placeholder: "O(n \\log n)",
    block: true,
  },
  {
    id: "table",
    label: "Tablo",
    icon: Table,
    prefix: "| Kavram | Açıklama |\n| --- | --- |\n| ",
    suffix: " | Örnek |",
    placeholder: "Terim",
    block: true,
  },
];

export function MarkdownToolbar({
  textareaRef,
  value,
  onChange,
  previewMode = false,
  onTogglePreview,
  showPreviewToggle = false,
}: MarkdownToolbarProps) {
  const applyFormat = (action: FormatAction) => {
    const el = textareaRef.current;
    if (!el) {
      const sep = action.block && value && !value.endsWith("\n") ? "\n" : "";
      onChange(`${value}${sep}${action.prefix}${action.placeholder}${action.suffix}`);
      return;
    }

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || action.placeholder;

    const needsLeadingNewline =
      action.block && start > 0 && value[start - 1] !== "\n";
    const leading = needsLeadingNewline ? "\n" : "";

    const inserted = `${leading}${action.prefix}${selected}${action.suffix}`;
    const nextValue = `${value.slice(0, start)}${inserted}${value.slice(end)}`;
    onChange(nextValue);

    const selectionStart = start + leading.length + action.prefix.length;
    const selectionEnd = selectionStart + selected.length;

    requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(selectionStart, selectionEnd);
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/50 px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-1">
        {FORMAT_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              disabled={previewMode}
              onClick={() => applyFormat(action)}
              title={action.label}
              aria-label={action.label}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-card hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Icon strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{action.label}</span>
            </button>
          );
        })}
      </div>

      {showPreviewToggle && onTogglePreview && (
        <button
          type="button"
          onClick={onTogglePreview}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            previewMode
              ? "border-primary/40 bg-primary text-primary-foreground"
              : "border-border/70 bg-card text-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          {previewMode ? (
            <>
              <Pencil strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Düzenle</span>
            </>
          ) : (
            <>
              <Eye strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Önizle</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
