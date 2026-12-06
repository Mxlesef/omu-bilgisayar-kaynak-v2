"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import {
  adminResolveReport,
  createCommunityNote,
  createCourseDiscussion,
  createDiscussionReply,
  fetchCommunityDataset,
  submitContentReport,
  toggleHelpfulOnTarget,
} from "@/lib/community-service";
import type {
  CommunityNote,
  ContentReport,
  CourseDiscussion,
  ReportReason,
  ReportTargetType,
  UserModerationRecord,
} from "@/types/community";

interface CommunityContextValue {
  notes: CommunityNote[];
  discussions: CourseDiscussion[];
  reports: ContentReport[];
  userModerationMap: Record<string, UserModerationRecord>;
  loading: boolean;
  addNote: (params: {
    courseId: string;
    courseCode: string;
    title: string;
    content: string;
    resourceUrl?: string;
  }) => Promise<CommunityNote>;
  addDiscussion: (params: {
    courseId: string;
    courseCode: string;
    title: string;
    body: string;
  }) => Promise<CourseDiscussion>;
  addReply: (params: {
    discussionId: string;
    courseId: string;
    body: string;
  }) => Promise<void>;
  toggleHelpful: (params: {
    targetType: "note" | "discussion";
    targetId: string;
  }) => Promise<void>;
  reportContent: (params: {
    targetId: string;
    targetType: ReportTargetType;
    courseId: string;
    courseCode: string;
    targetTitle: string;
    targetPreview: string;
    targetAuthorId: string;
    targetAuthorName: string;
    reason: ReportReason;
    description: string;
    discussionId?: string;
  }) => Promise<{ autoHidden: boolean }>;
  hasUserReported: (targetType: ReportTargetType, targetId: string) => boolean;
  resolveReport: (
    report: ContentReport,
    action: "approve" | "delete" | "ban"
  ) => Promise<void>;
  refreshCommunity: () => Promise<void>;
}

const CommunityContext = createContext<CommunityContextValue>({
  notes: [],
  discussions: [],
  reports: [],
  userModerationMap: {},
  loading: true,
  addNote: async () => {
    throw new Error("CommunityProvider yüklenmedi.");
  },
  addDiscussion: async () => {
    throw new Error("CommunityProvider yüklenmedi.");
  },
  addReply: async () => {},
  toggleHelpful: async () => {},
  reportContent: async () => ({ autoHidden: false }),
  hasUserReported: () => false,
  resolveReport: async () => {},
  refreshCommunity: async () => {},
});

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, canContribute } = useAuth();
  const [notes, setNotes] = useState<CommunityNote[]>([]);
  const [discussions, setDiscussions] = useState<CourseDiscussion[]>([]);
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [userModerationMap, setUserModerationMap] = useState<
    Record<string, UserModerationRecord>
  >({});
  const [loading, setLoading] = useState(true);

  const refreshCommunity = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCommunityDataset(isAdmin);
      setNotes(data.notes);
      setDiscussions(data.discussions);
      setReports(data.reports);
      setUserModerationMap(data.userModerationMap);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    let cancelled = false;
    void fetchCommunityDataset(isAdmin)
      .then((data) => {
        if (cancelled) return;
        setNotes(data.notes);
        setDiscussions(data.discussions);
        setReports(data.reports);
        setUserModerationMap(data.userModerationMap);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const assertCanContribute = () => {
    if (!user || !canContribute) {
      throw new Error(
        "Devam etmek için doğrulanmış bir OMÜ hesabıyla giriş yapmalısınız."
      );
    }
  };

  const addNote = async (params: {
    courseId: string;
    courseCode: string;
    title: string;
    content: string;
    resourceUrl?: string;
  }) => {
    assertCanContribute();
    const created = await createCommunityNote({
      ...params,
      authorId: user!.uid,
      authorName: user!.displayName,
    });
    setNotes((prev) => [created, ...prev]);
    return created;
  };

  const addDiscussion = async (params: {
    courseId: string;
    courseCode: string;
    title: string;
    body: string;
  }) => {
    assertCanContribute();
    const created = await createCourseDiscussion({
      ...params,
      authorId: user!.uid,
      authorName: user!.displayName,
    });
    setDiscussions((prev) => [created, ...prev]);
    return created;
  };

  const addReply = async (params: {
    discussionId: string;
    courseId: string;
    body: string;
  }) => {
    assertCanContribute();
    const reply = await createDiscussionReply({
      ...params,
      authorId: user!.uid,
      authorName: user!.displayName,
    });
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === params.discussionId ? { ...d, replies: [...d.replies, reply] } : d
      )
    );
  };

  const toggleHelpful = async (params: {
    targetType: "note" | "discussion";
    targetId: string;
  }) => {
    if (!user) return;
    const nextHelpful = await toggleHelpfulOnTarget({
      ...params,
      uid: user.uid,
    });
    if (params.targetType === "note") {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === params.targetId ? { ...n, helpfulBy: nextHelpful } : n
        )
      );
    } else {
      setDiscussions((prev) =>
        prev.map((d) =>
          d.id === params.targetId ? { ...d, helpfulBy: nextHelpful } : d
        )
      );
    }
  };

  const reportContent = async (params: {
    targetId: string;
    targetType: ReportTargetType;
    courseId: string;
    courseCode: string;
    targetTitle: string;
    targetPreview: string;
    targetAuthorId: string;
    targetAuthorName: string;
    reason: ReportReason;
    description: string;
    discussionId?: string;
  }) => {
    assertCanContribute();
    const { autoHidden } = await submitContentReport({
      ...params,
      reportedBy: user!.uid,
      reportedByEmail: user!.email,
    });
    await refreshCommunity();
    return { autoHidden };
  };

  const hasUserReported = (
    targetType: ReportTargetType,
    targetId: string
  ): boolean => {
    if (!user) return false;
    const deterministicId = `${targetType}_${targetId}_${user.uid}`;
    return reports.some(
      (r) =>
        r.id === deterministicId ||
        (r.targetType === targetType &&
          r.targetId === targetId &&
          r.reportedBy === user.uid)
    );
  };

  const resolveReport = async (
    report: ContentReport,
    action: "approve" | "delete" | "ban"
  ) => {
    if (!user || !isAdmin) {
      throw new Error("Bu işlem için yönetici (admin) yetkisi gerekir.");
    }
    await adminResolveReport({ report, action, adminUid: user.uid });
    await refreshCommunity();
  };

  return (
    <CommunityContext.Provider
      value={{
        notes,
        discussions,
        reports,
        userModerationMap,
        loading,
        addNote,
        addDiscussion,
        addReply,
        toggleHelpful,
        reportContent,
        hasUserReported,
        resolveReport,
        refreshCommunity,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  return useContext(CommunityContext);
}
