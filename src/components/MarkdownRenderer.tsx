"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "lucide-react";
import { isSafeHttpsUrl } from "@/lib/resource-links";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const lang = match ? match[1].toUpperCase() : "KOD";

  const extractText = (node: React.ReactNode): string => {
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(extractText).join("");
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return extractText(node.props.children);
    }
    return "";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(extractText(children));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400">
            {lang}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-300 transition-colors duration-150 hover:bg-zinc-800 hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Kodu kopyala"
        >
          {copied ? (
            <>
              <Check strokeWidth={1.75} className="h-3.5 w-3.5 text-rose-400" />
              <span className="text-rose-400">Kopyalandı</span>
            </>
          ) : (
            <>
              <Copy strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Kopyala</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

function slugifyHeading(node: React.ReactNode): string {
  const extract = (n: React.ReactNode): string => {
    if (typeof n === "string" || typeof n === "number") return String(n);
    if (Array.isArray(n)) return n.map(extract).join("");
    if (React.isValidElement<{ children?: React.ReactNode }>(n)) {
      return extract(n.props.children);
    }
    return "";
  };
  return extract(node)
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  return (
    <div
      className={`markdown-academic max-w-none text-[15px] leading-relaxed text-foreground/85 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={{
          h2: ({ children }) => {
            const id = slugifyHeading(children);
            return (
              <h2
                id={id || undefined}
                className="mt-9 mb-3 scroll-mt-20 border-b border-border/70 pb-2 text-xl font-semibold tracking-tight text-foreground"
              >
                {children}
              </h2>
            );
          },
          hr: () => <hr className="my-7 border-border/60" />,
          h3: ({ children }) => (
            <h3 className="mt-6 mb-2 text-base font-semibold tracking-tight text-foreground">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="my-3.5 leading-relaxed">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-3.5 ml-5 list-disc space-y-1.5 marker:text-primary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3.5 ml-5 list-decimal space-y-1.5 marker:font-mono marker:text-sm marker:font-semibold marker:text-primary">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-xl border border-primary/20 border-l-[3px] border-l-primary bg-primary/5 px-4 py-3 text-foreground">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-xl border border-border/70 bg-card">
              <table className="w-full border-collapse text-left text-sm [&_tbody_tr:nth-child(even)]:bg-muted/40">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-muted text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-border/70 px-4 py-2.5">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-border/50 px-4 py-2.5 align-top">
              {children}
            </td>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className: codeClass, children, ...props }) => {
            const isBlock =
              Boolean(codeClass && /language-|hljs/.test(codeClass)) ||
              (typeof children === "string" && children.includes("\n"));
            if (isBlock) {
              return <CodeBlock className={codeClass}>{children}</CodeBlock>;
            }
            return (
              <code
                {...props}
                className="rounded-md border border-border/70 bg-muted px-1.5 py-0.5 font-mono text-[13px] font-medium text-primary"
              >
                {children}
              </code>
            );
          },
          a: ({ href, children }) => {
            const safeHref =
              typeof href === "string" &&
              (href.startsWith("#") ||
                href.startsWith("/") ||
                isSafeHttpsUrl(href))
                ? href
                : null;
            if (!safeHref) {
              return (
                <span className="font-medium text-muted-foreground">
                  {children}
                </span>
              );
            }
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:opacity-85"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => {
            const safeLocalSrc =
              typeof src === "string" &&
              src.startsWith("/") &&
              !src.startsWith("//")
                ? src
                : null;
            if (!safeLocalSrc) {
              return (
                <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  [Harici görsel güvenlik nedeniyle gizlendi
                  {alt ? `: ${alt}` : ""}]
                </span>
              );
            }
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={safeLocalSrc}
                alt={alt || ""}
                loading="lazy"
                className="my-4 max-w-full rounded-xl border border-border/70"
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
