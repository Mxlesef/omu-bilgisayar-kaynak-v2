"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Eye,
  FileCheck2,
  Flag,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCommunity } from "@/context/CommunityContext";
import { useStudy } from "@/context/StudyContext";
import {
  fetchPendingSubmissions,
  moderateSubmission,
  type PendingSubmission,
} from "@/lib/data-service";
import { isSafeHttpsUrl } from "@/lib/resource-links";
import { REPORT_REASON_META, type ContentReport } from "@/types/community";
import { AdminTableSkeleton } from "@/components/ui/SkeletonLoaders";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminModerationPage() {
  const { user, loading: authLoading, isAdmin, isFirebaseReady } = useAuth();
  const {
    reports,
    userModerationMap,
    loading: communityLoading,
    resolveReport,
  } = useCommunity();
  const { refreshDataset } = useStudy();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<
    "pending" | "submissions" | "resolved" | "users"
  >("pending");
  const [pendingSubmissions, setPendingSubmissions] = useState<
    PendingSubmission[]
  >([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  useEffect(() => {
    if (!isAdmin || !isFirebaseReady) return;
    let cancelled = false;
    void fetchPendingSubmissions()
      .then((items) => {
        if (!cancelled) setPendingSubmissions(items);
      })
      .catch(() => {
        // Ignore if rules/offline prevent load
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, isFirebaseReady]);

  if (authLoading) {
    return (
      <div className="bg-background min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdminTableSkeleton />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-background min-h-screen">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
          <div className="rounded-2xl border border-rose-500/30 bg-white/5 p-8 text-center shadow-surface">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <ShieldAlert strokeWidth={1.75} className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-syne font-bold tracking-[-0.04em] text-white">
              403 — Yetkisiz Erişim
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Bu moderasyon paneli yalnızca{" "}
              <code className="font-mono font-semibold text-accent">
                role === &apos;admin&apos;
              </code>{" "}
              yetkisine sahip OMÜ yöneticileri tarafından görüntülenebilir.{" "}
              {user
                ? `Mevcut hesabınız (${user.email}) öğrenci rolündedir.`
                : "Henüz giriş yapmadınız."}
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 text-xs font-bold text-black hover:bg-accent/90"
            >
              <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
              <span>Müfredata Dön</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingReports = reports.filter((r) => r.status === "pending");
  const resolvedReports = reports.filter((r) => r.status !== "pending");
  const usersList = Object.values(userModerationMap);
  const bannedCount = usersList.filter((u) => u.isBanned).length;

  const handleAction = async (
    report: ContentReport,
    action: "approve" | "delete" | "ban"
  ) => {
    setBusyId(report.id);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await resolveReport(report, action);
      setFeedback(
        action === "approve"
          ? "İçerik onaylandı ve tekrar görünür hale getirildi."
          : action === "delete"
            ? "İçerik kalıcı olarak silindi ve yazarın uyarı sayacı +1 artırıldı."
            : "İçerik kaldırıldı ve kullanıcı hesap kısıtlaması (isBanned = true) uygulandı."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Moderasyon işlemi uygulanamadı."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleModerateSubmission = async (
    item: PendingSubmission,
    decision: "approved" | "rejected"
  ) => {
    setBusyId(item.id);
    setFeedback(null);
    setErrorMsg(null);
    setSubmissionsLoading(true);
    try {
      await moderateSubmission({ id: item.id, kind: item.kind, decision });
      setPendingSubmissions((prev) => prev.filter((s) => s.id !== item.id));
      if (decision === "approved") {
        await refreshDataset();
      }
      setFeedback(
        decision === "approved"
          ? "Katkı onaylandı ve canlı müfredatta yayınlandı."
          : "Bekleyen katkı reddedildi ve silindi."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Katkı moderasyonu uygulanamadı."
      );
    } finally {
      setBusyId(null);
      setSubmissionsLoading(false);
    }
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
              <ShieldAlert strokeWidth={1.75} className="h-4 w-4" />
              <span>OMÜ BİL-CENG // MODERASYON PANELİ</span>
            </div>
            <h1 className="mt-2 text-3xl font-syne font-bold tracking-[-0.04em] text-white sm:text-4xl">
              Topluluk Raporları ve İçerik Denetimi
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              3 veya daha fazla bildirim alan içerikler otomatik gizlenir ve
              aşağıdaki kuyruğa düşer.
            </p>
          </div>

          <span className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 font-mono text-xs font-semibold text-white">
            Admin: {user?.email}
          </span>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Bekleyen Raporlar",
              value: pendingReports.length,
              accent: pendingReports.length > 0,
            },
            {
              label: "Çözümlenen Raporlar",
              value: resolvedReports.length,
              accent: false,
            },
            {
              label: "Kayıtlı Kullanıcılar",
              value: usersList.length,
              accent: false,
            },
            {
              label: "Yasaklı Hesaplar",
              value: bannedCount,
              accent: bannedCount > 0,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-surface"
            >
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </div>
              <div
                className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${
                  stat.accent ? "text-accent" : "text-white"
                }`}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {feedback && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-200">
            <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5">
            <ErrorState message={errorMsg} />
          </div>
        )}

        {/* Admin Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            {
              id: "pending" as const,
              label: `Bekleyen Raporlar (${pendingReports.length})`,
              icon: Flag,
            },
            {
              id: "submissions" as const,
              label: `Bekleyen Katkılar (${pendingSubmissions.length})`,
              icon: FileCheck2,
            },
            {
              id: "resolved" as const,
              label: `İşlenen Geçmiş (${resolvedReports.length})`,
              icon: CheckCircle2,
            },
            {
              id: "users" as const,
              label: `Kullanıcı Uyarıları (${usersList.length})`,
              icon: Users,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${
                  active
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon strokeWidth={1.75} className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          {communityLoading ? (
            <AdminTableSkeleton />
          ) : tab === "pending" ? (
            pendingReports.length === 0 ? (
              <EmptyState
                title="Bekleyen Rapor Bulunmuyor"
                description="Topluluk akışı temiz görünüyor. Yeni bir içerik raporlandığında burada listelenecek."
              />
            ) : (
              <div className="space-y-4">
                {pendingReports.map((rep) => {
                  const authorMod = userModerationMap[rep.targetAuthorId];
                  const isBusy = busyId === rep.id;
                  return (
                    <article
                      key={rep.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-bold text-accent">
                            {rep.courseCode}
                          </span>
                          <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                            {REPORT_REASON_META[rep.reason].label}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            Tür: {rep.targetType}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {new Date(rep.createdAt).toLocaleString("tr-TR")}
                        </span>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
                        <div className="min-w-0 space-y-2">
                          <h3 className="text-lg font-semibold tracking-tight text-white">
                            {rep.targetTitle}
                          </h3>
                          <p className="rounded-xl border border-white/10 bg-white/3 p-3 text-xs leading-relaxed text-white/85">
                            {rep.targetPreview}
                          </p>
                          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                            <span>
                              İçerik Sahibi:{" "}
                              <strong className="text-white">
                                {rep.targetAuthorName}
                              </strong>{" "}
                              (Uyarı: {authorMod?.warningCount ?? 0}
                              {authorMod?.isBanned ? " · YASAKLI" : ""})
                            </span>
                            <span>
                              Bildiren:{" "}
                              <strong className="font-mono text-white">
                                {rep.reportedByEmail}
                              </strong>
                            </span>
                          </div>
                          {rep.description && (
                            <p className="text-xs italic text-muted-foreground">
                              Açıklama: &ldquo;{rep.description}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col justify-center gap-2 sm:min-w-[230px]">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(rep, "approve")}
                            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-60"
                          >
                            <Eye strokeWidth={1.75} className="h-4 w-4" />
                            <span>İçeriği Onayla ve Geri Aç</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(rep, "delete")}
                            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 text-xs font-semibold text-amber-900 hover:bg-amber-500/20 disabled:opacity-60"
                          >
                            <Trash2 strokeWidth={1.75} className="h-4 w-4" />
                            <span>İçeriği Kalıcı Sil (+1 Uyarı)</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAction(rep, "ban")}
                            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 text-xs font-bold text-black hover:bg-accent/90 disabled:opacity-60"
                          >
                            <Ban strokeWidth={1.75} className="h-4 w-4" />
                            <span>Kullanıcıyı Yasakla</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : tab === "submissions" ? (
            submissionsLoading ? (
              <AdminTableSkeleton />
            ) : pendingSubmissions.length === 0 ? (
              <EmptyState
                title="Bekleyen Katkı Bulunmuyor"
                description="Konu, soru veya harici kaynak kuyruğunda onay bekleyen gönderi yok."
              />
            ) : (
              <div className="space-y-4">
                {pendingSubmissions.map((item) => {
                  const isBusy = busyId === item.id;
                  const kindLabel =
                    item.kind === "topic"
                      ? "Konu"
                      : item.kind === "question"
                        ? "Soru"
                        : "Harici Kaynak";
                  return (
                    <article
                      key={`${item.kind}-${item.id}`}
                      className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-surface"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-accent">
                            {item.courseId}
                          </span>
                          <span className="rounded-md border border-white/10 bg-white/3 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                            {kindLabel}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Gönderen: <strong className="text-white">{item.authorName}</strong>
                          </span>
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {item.createdAt}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
                        <div className="min-w-0 space-y-2">
                          <h3 className="text-lg font-semibold tracking-tight text-white">
                            {item.title}
                          </h3>
                          <p className="rounded-xl border border-white/10 bg-white/3 p-3 text-xs leading-relaxed text-white/85">
                            {item.preview}
                          </p>
                          {item.url && isSafeHttpsUrl(item.url) && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block font-mono text-xs font-medium text-accent underline"
                            >
                              {item.url}
                            </a>
                          )}
                        </div>
                        <div className="flex flex-col justify-center gap-2 sm:min-w-[200px]">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleModerateSubmission(item, "approved")
                            }
                            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-60"
                          >
                            <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
                            <span>Onayla ve Yayınla</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleModerateSubmission(item, "rejected")
                            }
                            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 text-xs font-semibold text-white hover:bg-rose-500/20 disabled:opacity-60"
                          >
                            <XCircle strokeWidth={1.75} className="h-4 w-4" />
                            <span>Reddet ve Sil</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : tab === "resolved" ? (
            resolvedReports.length === 0 ? (
              <EmptyState
                title="Henüz İşlenen Rapor Yok"
                description="Çözümlenen veya reddedilen moderasyon işlemleri burada arşivlenir."
              />
            ) : (
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 px-5 shadow-surface">
                {resolvedReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="mr-2 font-mono font-semibold text-accent">
                        {rep.courseCode}
                      </span>
                      <span className="font-semibold text-white">
                        {rep.targetTitle}
                      </span>
                      <span className="ml-2 text-muted-foreground">
                        ({REPORT_REASON_META[rep.reason].label})
                      </span>
                    </div>
                    <span className="rounded-md border border-white/10 bg-white/3 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-white">
                      {rep.status}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5 shadow-surface">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-white/3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Kullanıcı</th>
                    <th className="px-4 py-3">E-posta</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Uyarı</th>
                    <th className="px-4 py-3">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {usersList.map((u) => (
                    <tr key={u.uid}>
                      <td className="px-4 py-3 font-semibold text-white">
                        {u.displayName}
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">
                        {u.email}
                      </td>
                      <td className="px-4 py-3 font-mono uppercase text-white/85">
                        {u.role}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {u.warningCount > 0 && (
                            <AlertTriangle
                              strokeWidth={1.75}
                              className="h-3.5 w-3.5 text-amber-500"
                            />
                          )}
                          {u.warningCount}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.isBanned ? (
                          <span className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-accent">
                            Yasaklı
                          </span>
                        ) : (
                          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-400">
                            Aktif
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
