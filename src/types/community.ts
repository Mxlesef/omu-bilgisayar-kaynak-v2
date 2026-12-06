export type UserRole = "student" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  warningCount: number;
  isBanned: boolean;
  createdAt: string;
}

export type ReportReason =
  | "spam"
  | "harassment"
  | "wrong-course"
  | "copyright";

export type ReportTargetType = "note" | "discussion" | "reply" | "resource";

export type ReportStatus = "pending" | "approved" | "deleted" | "banned";

export const REPORT_REASON_META: Record<
  ReportReason,
  { label: string; description: string }
> = {
  spam: {
    label: "Spam / Alakasız İçerik",
    description: "Reklam, anlamsız metin veya ders dışı paylaşım.",
  },
  harassment: {
    label: "Hakaret / Uygunsuz Dil",
    description: "Saygısız ifade, kişisel saldırı veya topluluk kuralları ihlali.",
  },
  "wrong-course": {
    label: "Yanlış Ders / Hatalı Bilgi",
    description: "Başka bir derse ait içerik veya yanıltıcı teknik bilgi.",
  },
  copyright: {
    label: "Telif Hakkı İhlali",
    description: "İzinsiz paylaşılan telifli kitap veya sınav materyali.",
  },
};

export interface ContentReport {
  id: string;
  targetId: string;
  targetType: ReportTargetType;
  courseId: string;
  courseCode: string;
  targetTitle: string;
  targetPreview: string;
  targetAuthorId: string;
  targetAuthorName: string;
  reportedBy: string;
  reportedByEmail: string;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  createdAt: string;
  discussionId?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface CommunityNote {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  content: string;
  resourceUrl?: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  helpfulBy: string[];
  reportCount: number;
  isHidden: boolean;
}

export interface DiscussionReply {
  id: string;
  discussionId: string;
  courseId: string;
  body: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  helpfulBy: string[];
  reportCount: number;
  isHidden: boolean;
}

export interface CourseDiscussion {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  helpfulBy: string[];
  reportCount: number;
  isHidden: boolean;
  replies: DiscussionReply[];
}

export interface UserModerationRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  warningCount: number;
  isBanned: boolean;
  createdAt: string;
}

export const AUTO_HIDE_REPORT_THRESHOLD = 3;
