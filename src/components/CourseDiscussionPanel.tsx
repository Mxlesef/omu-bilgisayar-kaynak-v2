"use client";

import React, { useState } from "react";
import { Flag, MessageSquare, Send, ThumbsUp, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCommunity } from "@/context/CommunityContext";
import type { Course } from "@/types/curriculum";
import { ContributionGateBanner } from "./ContributionGateBanner";
import { MarkdownRenderer } from "./MarkdownRenderer";
import type { ReportTargetPayload } from "./ReportModal";
import { EmptyState } from "./ui/EmptyState";
import { NoteCardSkeleton } from "./ui/SkeletonLoaders";

interface CourseDiscussionPanelProps {
  course: Course;
  onReport: (payload: ReportTargetPayload) => void;
}

export function CourseDiscussionPanel({
  course,
  onReport,
}: CourseDiscussionPanelProps) {
  const { user, canContribute } = useAuth();
  const {
    discussions,
    loading,
    addDiscussion,
    addReply,
    toggleHelpful,
    hasUserReported,
  } = useCommunity();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const visibleDiscussions = discussions.filter(
    (d) => d.courseId === course.id && !d.isHidden
  );

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await addDiscussion({
        courseId: course.id,
        courseCode: course.code,
        title: title.trim(),
        body: body.trim(),
      });
      setTitle("");
      setBody("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateReply = async (e: React.FormEvent, discussionId: string) => {
    e.preventDefault();
    const draft = (replyDrafts[discussionId] || "").trim();
    if (!draft) return;
    setReplyingId(discussionId);
    try {
      await addReply({
        discussionId,
        courseId: course.id,
        body: draft,
      });
      setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
    } finally {
      setReplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-surface">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare strokeWidth={1.75} className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {course.code} — Tartışma &amp; Soru-Cevap
          </h2>
        </div>

        <ContributionGateBanner actionLabel="soru sormak veya yanıt yazmak">
          <form onSubmit={handleCreateThread} className="space-y-3">
            <input
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Soru veya tartışma başlığı (ör. Vize 2. soru çözümü hakkında)..."
              className="h-10 w-full rounded-xl border border-border/70 bg-muted/40 px-3.5 text-sm text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
            />
            <textarea
              rows={3}
              required
              maxLength={20000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Sorunuzu veya paylaşmak istediğiniz detayı yazın (Markdown ve $LaTeX$ desteklenir)..."
              className="w-full rounded-xl border border-border/70 bg-muted/40 p-3.5 text-sm text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                <Send strokeWidth={1.75} className="h-3.5 w-3.5" />
                <span>{submitting ? "Paylaşılıyor..." : "Soru / Başlık Aç"}</span>
              </button>
            </div>
          </form>
        </ContributionGateBanner>
      </div>

      {loading ? (
        <NoteCardSkeleton count={2} />
      ) : visibleDiscussions.length === 0 ? (
        <EmptyState
          title="Henüz Tartışma Başlatılmamış"
          description="Bu derse henüz soru veya tartışma eklenmemiş, ilk paylaşımı sen yap!"
        />
      ) : (
        <div className="space-y-4">
          {visibleDiscussions.map((disc) => {
            const visibleReplies = disc.replies.filter((r) => !r.isHidden);
            const isHelpful = Boolean(user && disc.helpfulBy.includes(user.uid));
            const reported = hasUserReported("discussion", disc.id);

            return (
              <article
                key={disc.id}
                className="rounded-2xl border border-border/70 bg-card p-5 shadow-surface"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md border border-border/70 bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                      {disc.courseCode}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <User strokeWidth={1.75} className="h-3.5 w-3.5 text-muted-foreground" />
                      {disc.authorName}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {new Date(disc.createdAt).toLocaleDateString("tr-TR")}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onReport({
                        targetId: disc.id,
                        targetType: "discussion",
                        courseId: disc.courseId,
                        courseCode: disc.courseCode,
                        targetTitle: disc.title,
                        targetPreview: disc.body.slice(0, 180),
                        targetAuthorId: disc.authorId,
                        targetAuthorName: disc.authorName,
                      })
                    }
                    className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      reported
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "border-border/70 text-muted-foreground hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    <Flag strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span>{reported ? "Bildirildi" : "Bildir / Raporla"}</span>
                  </button>
                </div>

                <h3 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
                  {disc.title}
                </h3>
                <div className="mt-1.5 text-sm">
                  <MarkdownRenderer content={disc.body} />
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!canContribute}
                    onClick={async () => {
                      try {
                        await toggleHelpful({
                          targetType: "discussion",
                          targetId: disc.id,
                        });
                      } catch {
                        // Permission enforced by Firestore rules
                      }
                    }}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${
                      isHelpful
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-border/70 bg-muted/50 text-foreground hover:bg-muted"
                    }`}
                  >
                    <ThumbsUp strokeWidth={1.75} className="h-3.5 w-3.5" />
                    <span className="tabular-nums">
                      Faydalı ({disc.helpfulBy.length})
                    </span>
                  </button>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {visibleReplies.length} yanıt
                  </span>
                </div>

                {/* Replies */}
                {visibleReplies.length > 0 && (
                  <div className="mt-4 space-y-2.5 border-t border-border/60 pt-4 pl-3">
                    {visibleReplies.map((reply) => {
                      const replyReported = hasUserReported("reply", reply.id);
                      return (
                        <div
                          key={reply.id}
                          className="rounded-xl border border-border/70 bg-muted/35 p-3.5"
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold text-foreground">
                                {reply.authorName}
                              </span>
                              <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
                                {new Date(reply.createdAt).toLocaleDateString(
                                  "tr-TR"
                                )}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onReport({
                                  targetId: reply.id,
                                  targetType: "reply",
                                  courseId: disc.courseId,
                                  courseCode: disc.courseCode,
                                  targetTitle: `Yanıt (${disc.title.slice(0, 30)})`,
                                  targetPreview: reply.body.slice(0, 180),
                                  targetAuthorId: reply.authorId,
                                  targetAuthorName: reply.authorName,
                                  discussionId: disc.id,
                                })
                              }
                              aria-label="Yanıtı bildir"
                              className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[10.5px] font-medium transition-colors duration-150 ${
                                replyReported
                                  ? "text-amber-700 dark:text-amber-300"
                                  : "text-muted-foreground hover:text-primary"
                              }`}
                            >
                              <Flag strokeWidth={1.75} className="h-3 w-3" />
                              <span>{replyReported ? "Bildirildi" : "Bildir"}</span>
                            </button>
                          </div>
                          <div className="text-xs">
                            <MarkdownRenderer content={reply.body} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Reply Composer (verified + non-banned only) */}
                {canContribute && (
                  <form
                    onSubmit={(e) => handleCreateReply(e, disc.id)}
                    className="mt-4 flex flex-col gap-2 border-t border-border/60 pt-3 sm:flex-row"
                  >
                    <input
                      type="text"
                      required
                      maxLength={10000}
                      value={replyDrafts[disc.id] || ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [disc.id]: e.target.value,
                        }))
                      }
                      placeholder="Bu soruya yanıt yazın..."
                      className="h-10 min-w-0 flex-1 rounded-xl border border-border/70 bg-muted/40 px-3 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={replyingId === disc.id}
                      className="h-10 shrink-0 cursor-pointer rounded-xl bg-foreground px-4 text-xs font-semibold text-background transition-colors duration-150 hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                    >
                      Yanıtla
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
