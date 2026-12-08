import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

/**
 * İstemci tarafı içerik sınırları — firestore.rules içindeki sunucu
 * limitleriyle birebir aynıdır (kural ihlalinden önce anlaşılır hata
 * göstermek için erken doğrulama).
 */
export const CONTENT_LIMITS = {
  noteTitle: 200,
  noteContent: 20000,
  discussionTitle: 200,
  discussionBody: 10000,
  replyBody: 10000,
  reportDescription: 1000,
} as const;

function assertLength(value: string, limit: number, label: string): void {
  if (value.length > limit) {
    throw new Error(
      `${label} en fazla ${limit} karakter olabilir (şu an ${value.length}).`
    );
  }
}
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  ensureLocalUserRecord,
  loadLocalUserModerationMap,
  updateLocalUserModeration,
} from "@/lib/omu-auth";
import { validateSafeHttpsUrl } from "@/lib/resource-links";
import {
  AUTO_HIDE_REPORT_THRESHOLD,
  type CommunityNote,
  type ContentReport,
  type CourseDiscussion,
  type DiscussionReply,
  type ReportReason,
  type ReportTargetType,
  type UserModerationRecord,
} from "@/types/community";

const NOTES_STORAGE_KEY = "omu-cs-community-notes-v1";
const DISCUSSIONS_STORAGE_KEY = "omu-cs-community-discussions-v1";
const REPORTS_STORAGE_KEY = "omu-cs-community-reports-v1";

const SEED_NOTES: CommunityNote[] = [
  {
    id: "seed-note-bil103-1",
    courseId: "bil103",
    courseCode: "BİL103",
    title: "Ruby'de each vs map ve Doğruluk (Truthiness) Vize Özeti",
    content: `Vize sorularında en sık karıştırılan iki nokta:

1. **Truthiness:** Ruby'de yalnızca \`false\` ve \`nil\` falsy'dir; \`0\`, \`""\` ve \`[]\` **truthy** kabul edilir.
2. **Dönüş Değerleri:** \`each\` her zaman orijinal diziyi döndürür, \`map\` ise dönüştürülmüş yeni bir \`Array\` üretir.

\`\`\`ruby
sayilar = [1, 2, 3]
a = sayilar.each { |x| x * 10 } # => [1, 2, 3]
b = sayilar.map  { |x| x * 10 } # => [10, 20, 30]
\`\`\``,
    authorId: "seed-student-1",
    authorName: "Ahmet Yılmaz",
    createdAt: "2026-11-28T14:20:00.000Z",
    helpfulBy: ["seed-student-2", "seed-student-3"],
    reportCount: 0,
    isHidden: false,
  },
  {
    id: "seed-note-bil101-1",
    courseId: "bil101",
    courseCode: "BİL101",
    title: "Tek Noktalı Kaydırma (IEEE 754) & Branching Hızlı Kontrol Listesi",
    content: `- Sayıyı önce $1.\\text{xxx}_2 \\times 2^e$ biçiminde normalize edip gizli \`1.\` bitini atıyoruz.
- Yanlı üs: $E = e + 127$ (8 bit).
- **Dallanma (Branching):** \`BEQ\` / \`JZ\` gibi koşullu dallanmalarda \`PC\` önce \`PC + 4\` değerine güncellenir; göreli ofset bu yeni \`PC\` üzerine eklenir.`,
    authorId: "seed-student-2",
    authorName: "Zeynep Demir",
    createdAt: "2026-11-29T18:10:00.000Z",
    helpfulBy: ["seed-student-1"],
    reportCount: 0,
    isHidden: false,
  },
  {
    id: "seed-note-tbmat111-1",
    courseId: "tbmat111",
    courseCode: "TBMAT111",
    title: "Arc Fonksiyonları Esas Değer Aralıkları ve Hiperbolik Türev Uyarısı",
    content: `Trigonometrik ters denklemlerde bulunan kökleri esas değer aralığında kontrol etmeyi unutmayın:

- $\\arcsin x \\in [-\\pi/2, \\pi/2]$, $\\arccos x \\in [0, \\pi]$, $\\arctan x \\in (-\\pi/2, \\pi/2)$
- Hiperbolik kosinüsün türevinde **eksi işareti yoktur**: $\\frac{d}{dx}[\\cosh(u)] = +u'\\sinh(u)$.`,
    authorId: "seed-student-3",
    authorName: "Kerem Kaya",
    createdAt: "2026-11-30T11:45:00.000Z",
    helpfulBy: ["seed-student-1", "seed-student-2"],
    reportCount: 0,
    isHidden: false,
  },
  {
    id: "seed-note-bil203-1",
    courseId: "bil203",
    courseCode: "BİL203",
    title: "AVL Ağaçlarında LR ve RL Çift Döndürme Özeti",
    content: `Denge faktörü $|\\text{sol} - \\text{sağ}| > 1$ olduğunda tek döndürme yetmeyen düğümlerde önce alt çocuğa, sonra kök düğüme döndürme uygulanır.`,
    authorId: "seed-student-2",
    authorName: "Zeynep Demir",
    createdAt: "2026-11-25T16:00:00.000Z",
    helpfulBy: ["seed-student-1"],
    reportCount: 0,
    isHidden: false,
  },
];

const SEED_DISCUSSIONS: CourseDiscussion[] = [
  {
    id: "seed-disc-bil103-1",
    courseId: "bil103",
    courseCode: "BİL103",
    title: "Ruby'de Hash.new([]) ile Hash.new { |h, k| h[k] = [] } farkı neden önemli?",
    body: "Derste hocamız `Hash.new([])` yazdığınızda tüm anahtarların aynı dizi referansını paylaştığını söyledi. Sınavda buna benzer bir çıktı sorusu gelebilir mi?",
    authorId: "seed-student-3",
    authorName: "Kerem Kaya",
    createdAt: "2026-11-29T12:15:00.000Z",
    helpfulBy: ["seed-student-1"],
    reportCount: 0,
    isHidden: false,
    replies: [
      {
        id: "seed-reply-bil103-1",
        discussionId: "seed-disc-bil103-1",
        courseId: "bil103",
        body: "Evet! `h = Hash.new([])` yaptığında `h[:a] << 1` hem `h[:b]` değerini `[1]` yapar hem de `h.keys` boş kalır. Her anahtara ayrı dizi için mutlaka bloklu form `Hash.new { |h, k| h[k] = [] }` kullanmalısın.",
        authorId: "seed-student-1",
        authorName: "Ahmet Yılmaz",
        createdAt: "2026-11-29T13:05:00.000Z",
        helpfulBy: ["seed-student-3"],
        reportCount: 0,
        isHidden: false,
      },
    ],
  },
  {
    id: "seed-disc-bil101-1",
    courseId: "bil101",
    courseCode: "BİL101",
    title: "Branching sırasında PC ne zaman +4 artırılıyor?",
    body: "PC-relative hedef adres hesaplarken ofseti komutun kendi adresine mi yoksa PC + 4 üzerine mi eklemeliyiz?",
    authorId: "seed-student-1",
    authorName: "Ahmet Yılmaz",
    createdAt: "2026-12-01T15:30:00.000Z",
    helpfulBy: ["seed-student-2"],
    reportCount: 0,
    isHidden: false,
    replies: [
      {
        id: "seed-reply-bil101-1",
        discussionId: "seed-disc-bil101-1",
        courseId: "bil101",
        body: "Fetch aşamasında komut getirilirken `PC <- PC + 4` otomatik olarak güncellendiği için Execute aşamasındaki dallanma ofseti daima `PC + 4` üzerine eklenir.",
        authorId: "seed-student-2",
        authorName: "Zeynep Demir",
        createdAt: "2026-12-01T16:10:00.000Z",
        helpfulBy: [],
        reportCount: 0,
        isHidden: false,
      },
    ],
  },
];

function readLocalList<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return [...fallback];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    return JSON.parse(raw) as T[];
  } catch {
    return [...fallback];
  }
}

function writeLocalList<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export interface CommunityDataset {
  notes: CommunityNote[];
  discussions: CourseDiscussion[];
  reports: ContentReport[];
  userModerationMap: Record<string, UserModerationRecord>;
}

function toIsoDate(value: unknown, fallback: string): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "string" && value.length > 0) return value;
  return fallback;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function fetchCommunityDataset(
  isAdminUser: boolean
): Promise<CommunityDataset> {
  if (!isFirebaseConfigured || !db) {
    const localModMap = loadLocalUserModerationMap();
    return {
      notes: readLocalList<CommunityNote>(NOTES_STORAGE_KEY, SEED_NOTES),
      discussions: readLocalList<CourseDiscussion>(
        DISCUSSIONS_STORAGE_KEY,
        SEED_DISCUSSIONS
      ),
      reports: readLocalList<ContentReport>(REPORTS_STORAGE_KEY, []),
      userModerationMap: localModMap,
    };
  }

  const firestore = db;
  try {
    const notesQ = isAdminUser
      ? collection(firestore, "notes")
      : query(collection(firestore, "notes"), where("isHidden", "==", false));
    const discQ = isAdminUser
      ? collection(firestore, "discussions")
      : query(
          collection(firestore, "discussions"),
          where("isHidden", "==", false)
        );

    const [notesSnap, discSnap] = await withTimeout(
      Promise.all([getDocs(notesQ), getDocs(discQ)]),
      4500
    );

    const notes: CommunityNote[] = notesSnap.docs.map((d) => {
      const data = d.data();
      const rawResourceUrl =
        typeof data.resourceUrl === "string" && data.resourceUrl.trim()
          ? data.resourceUrl.trim()
          : typeof data.attachmentUrl === "string" && data.attachmentUrl.trim()
            ? data.attachmentUrl.trim()
            : undefined;
      return {
        id: d.id,
        courseId: String(data.courseId || ""),
        courseCode: String(data.courseCode || ""),
        title: String(data.title || ""),
        content: String(data.content || data.contentMarkdown || ""),
        resourceUrl: rawResourceUrl,
        authorId: String(data.authorId || ""),
        authorName: String(data.authorName || "OMÜ Öğrencisi"),
        createdAt: toIsoDate(data.createdAt, new Date().toISOString()),
        helpfulBy: Array.isArray(data.helpfulBy) ? data.helpfulBy : [],
        reportCount: typeof data.reportCount === "number" ? data.reportCount : 0,
        isHidden: Boolean(data.isHidden),
      };
    });

    const discussions: CourseDiscussion[] = await withTimeout(
      Promise.all(
        discSnap.docs.map(async (d) => {
          const data = d.data();
          let subReplies: DiscussionReply[] = [];
          try {
            const repliesRef = collection(
              firestore,
              "discussions",
              d.id,
              "replies"
            );
            const repliesQ = isAdminUser
              ? repliesRef
              : query(repliesRef, where("isHidden", "==", false));
            const rSnap = await getDocs(repliesQ);
            subReplies = rSnap.docs.map((rd) => {
              const rData = rd.data();
              return {
                id: rd.id,
                discussionId: d.id,
                courseId: String(rData.courseId || data.courseId || ""),
                body: String(rData.body || ""),
                authorId: String(rData.authorId || ""),
                authorName: String(rData.authorName || "OMÜ Öğrencisi"),
                createdAt: toIsoDate(rData.createdAt, new Date().toISOString()),
                helpfulBy: Array.isArray(rData.helpfulBy) ? rData.helpfulBy : [],
                reportCount:
                  typeof rData.reportCount === "number" ? rData.reportCount : 0,
                isHidden: Boolean(rData.isHidden),
              };
            });
          } catch {
            // Fall back cleanly if replies subcollection is not yet readable
          }

          const legacyReplies: DiscussionReply[] = Array.isArray(data.replies)
            ? (data.replies as DiscussionReply[]).filter(
                (r) => isAdminUser || !r.isHidden
              )
            : [];
          const replyMap = new Map<string, DiscussionReply>();
          for (const r of legacyReplies) {
            replyMap.set(r.id, r);
          }
          for (const r of subReplies) {
            replyMap.set(r.id, r);
          }
          const mergedReplies = Array.from(replyMap.values()).sort((a, b) =>
            a.createdAt.localeCompare(b.createdAt)
          );

          return {
            id: d.id,
            courseId: String(data.courseId || ""),
            courseCode: String(data.courseCode || ""),
            title: String(data.title || ""),
            body: String(data.body || ""),
            authorId: String(data.authorId || ""),
            authorName: String(data.authorName || "OMÜ Öğrencisi"),
            createdAt: toIsoDate(data.createdAt, new Date().toISOString()),
            helpfulBy: Array.isArray(data.helpfulBy) ? data.helpfulBy : [],
            reportCount:
              typeof data.reportCount === "number" ? data.reportCount : 0,
            isHidden: Boolean(data.isHidden),
            replies: mergedReplies,
          };
        })
      ),
      4500
    );

    let reports: ContentReport[] = [];
    const userModerationMap: Record<string, UserModerationRecord> = {};

    if (isAdminUser) {
      const [reportsSnap, usersSnap] = await Promise.all([
        getDocs(collection(firestore, "reports")),
        getDocs(collection(firestore, "users")),
      ]);
      reports = reportsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          targetId: String(data.targetId || ""),
          targetType: (data.targetType as ReportTargetType) || "note",
          courseId: String(data.courseId || ""),
          courseCode: String(data.courseCode || ""),
          targetTitle: String(data.targetTitle || ""),
          targetPreview: String(data.targetPreview || ""),
          targetAuthorId: String(data.targetAuthorId || ""),
          targetAuthorName: String(data.targetAuthorName || ""),
          reportedBy: String(data.reportedBy || ""),
          reportedByEmail: String(data.reportedByEmail || ""),
          reason: (data.reason as ReportReason) || "spam",
          description: String(data.description || ""),
          status: (data.status as ContentReport["status"]) || "pending",
          createdAt: toIsoDate(data.createdAt, new Date().toISOString()),
          discussionId:
            typeof data.discussionId === "string"
              ? data.discussionId
              : undefined,
          resolvedBy:
            typeof data.resolvedBy === "string" ? data.resolvedBy : undefined,
          resolvedAt:
            typeof data.resolvedAt === "string" ? data.resolvedAt : undefined,
        };
      });
      usersSnap.docs.forEach((d) => {
        const data = d.data();
        userModerationMap[d.id] = {
          uid: d.id,
          email: String(data.email || ""),
          displayName: String(data.displayName || "OMÜ Kullanıcısı"),
          role: data.role === "admin" ? "admin" : "student",
          warningCount:
            typeof data.warningCount === "number" ? data.warningCount : 0,
          isBanned: Boolean(data.isBanned),
          createdAt: toIsoDate(data.createdAt, new Date().toISOString()),
        };
      });
    }

    return {
      notes,
      discussions,
      reports,
      userModerationMap,
    };
  } catch {
    return {
      notes: [],
      discussions: [],
      reports: [],
      userModerationMap: {},
    };
  }
}

export async function createCommunityNote(
  noteInput: Omit<
    CommunityNote,
    "id" | "createdAt" | "helpfulBy" | "reportCount" | "isHidden"
  >
): Promise<CommunityNote> {
  assertLength(noteInput.title.trim(), CONTENT_LIMITS.noteTitle, "Not başlığı");
  assertLength(
    noteInput.content.trim(),
    CONTENT_LIMITS.noteContent,
    "Not içeriği"
  );

  if (!isFirebaseConfigured || !db) {
    ensureLocalUserRecord({
      uid: noteInput.authorId,
      email: `${noteInput.authorId}@stu.omu.edu.tr`,
      displayName: noteInput.authorName,
    });
  }

  let cleanResourceUrl: string | undefined;
  if (noteInput.resourceUrl && noteInput.resourceUrl.trim()) {
    const validation = validateSafeHttpsUrl(noteInput.resourceUrl);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    cleanResourceUrl = validation.normalizedUrl;
  }

  const now = new Date().toISOString();
  const noteBase = {
    courseId: noteInput.courseId,
    courseCode: noteInput.courseCode,
    title: noteInput.title.trim(),
    content: noteInput.content.trim(),
    authorId: noteInput.authorId,
    authorName: noteInput.authorName,
    ...(cleanResourceUrl ? { resourceUrl: cleanResourceUrl } : {}),
  };

  if (!isFirebaseConfigured || !db) {
    const newNote: CommunityNote = {
      ...noteBase,
      id: `note-${Date.now()}`,
      createdAt: now,
      helpfulBy: [],
      reportCount: 0,
      isHidden: false,
    };
    const items = readLocalList<CommunityNote>(NOTES_STORAGE_KEY, SEED_NOTES);
    writeLocalList(NOTES_STORAGE_KEY, [newNote, ...items]);
    return newNote;
  }

  const ref = await addDoc(collection(db, "notes"), {
    ...noteBase,
    helpfulBy: [],
    reportCount: 0,
    isHidden: false,
    createdAt: serverTimestamp(),
  });
  return {
    ...noteBase,
    id: ref.id,
    createdAt: now,
    helpfulBy: [],
    reportCount: 0,
    isHidden: false,
  };
}

export async function createCourseDiscussion(
  input: Omit<
    CourseDiscussion,
    "id" | "createdAt" | "helpfulBy" | "reportCount" | "isHidden" | "replies"
  >
): Promise<CourseDiscussion> {
  assertLength(input.title.trim(), CONTENT_LIMITS.discussionTitle, "Başlık");
  assertLength(input.body.trim(), CONTENT_LIMITS.discussionBody, "Soru gövdesi");

  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    const item: CourseDiscussion = {
      ...input,
      id: `disc-${Date.now()}`,
      createdAt: now,
      helpfulBy: [],
      reportCount: 0,
      isHidden: false,
      replies: [],
    };
    const all = readLocalList<CourseDiscussion>(
      DISCUSSIONS_STORAGE_KEY,
      SEED_DISCUSSIONS
    );
    writeLocalList(DISCUSSIONS_STORAGE_KEY, [item, ...all]);
    return item;
  }

  const ref = await addDoc(collection(db, "discussions"), {
    ...input,
    helpfulBy: [],
    reportCount: 0,
    isHidden: false,
    replies: [],
    createdAt: serverTimestamp(),
  });
  return {
    ...input,
    id: ref.id,
    createdAt: now,
    helpfulBy: [],
    reportCount: 0,
    isHidden: false,
    replies: [],
  };
}

export async function createDiscussionReply(params: {
  discussionId: string;
  courseId: string;
  body: string;
  authorId: string;
  authorName: string;
}): Promise<DiscussionReply> {
  assertLength(params.body.trim(), CONTENT_LIMITS.replyBody, "Yanıt");

  const reply: DiscussionReply = {
    id: `reply-${Date.now()}`,
    discussionId: params.discussionId,
    courseId: params.courseId,
    body: params.body.trim(),
    authorId: params.authorId,
    authorName: params.authorName,
    createdAt: new Date().toISOString(),
    helpfulBy: [],
    reportCount: 0,
    isHidden: false,
  };

  if (!isFirebaseConfigured || !db) {
    const all = readLocalList<CourseDiscussion>(
      DISCUSSIONS_STORAGE_KEY,
      SEED_DISCUSSIONS
    );
    const updated = all.map((d) =>
      d.id === params.discussionId ? { ...d, replies: [...d.replies, reply] } : d
    );
    writeLocalList(DISCUSSIONS_STORAGE_KEY, updated);
    return reply;
  }

  const ref = await addDoc(
    collection(db, "discussions", params.discussionId, "replies"),
    {
      discussionId: params.discussionId,
      courseId: params.courseId,
      body: params.body.trim(),
      authorId: params.authorId,
      authorName: params.authorName,
      helpfulBy: [],
      reportCount: 0,
      isHidden: false,
      createdAt: serverTimestamp(),
    }
  );
  return {
    ...reply,
    id: ref.id,
  };
}

export async function toggleHelpfulOnTarget(params: {
  targetType: "note" | "discussion";
  targetId: string;
  uid: string;
}): Promise<string[]> {
  if (!isFirebaseConfigured || !db) {
    if (params.targetType === "note") {
      const items = readLocalList<CommunityNote>(NOTES_STORAGE_KEY, SEED_NOTES);
      let nextHelpful: string[] = [];
      const updated = items.map((item) => {
        if (item.id !== params.targetId) return item;
        const exists = item.helpfulBy.includes(params.uid);
        nextHelpful = exists
          ? item.helpfulBy.filter((u) => u !== params.uid)
          : [...item.helpfulBy, params.uid];
        return { ...item, helpfulBy: nextHelpful };
      });
      writeLocalList(NOTES_STORAGE_KEY, updated);
      return nextHelpful;
    }

    const items = readLocalList<CourseDiscussion>(
      DISCUSSIONS_STORAGE_KEY,
      SEED_DISCUSSIONS
    );
    let nextHelpful: string[] = [];
    const updated = items.map((item) => {
      if (item.id !== params.targetId) return item;
      const exists = item.helpfulBy.includes(params.uid);
      nextHelpful = exists
        ? item.helpfulBy.filter((u) => u !== params.uid)
        : [...item.helpfulBy, params.uid];
      return { ...item, helpfulBy: nextHelpful };
    });
    writeLocalList(DISCUSSIONS_STORAGE_KEY, updated);
    return nextHelpful;
  }

  const coll = params.targetType === "note" ? "notes" : "discussions";
  const ref = doc(db, coll, params.targetId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return [];
  const current = Array.isArray(snap.data().helpfulBy)
    ? (snap.data().helpfulBy as string[])
    : [];
  const isMember = current.includes(params.uid);
  // Atomik güncelleme: tüm listeyi updateDoc ile yazmak eşzamanlılık
  // yarışına (kayıp güncelleme) yol açardı. arrayUnion/arrayRemove ile
  // her istemci yalnızca kendi oyunu değiştirir — firestore.rules da
  // yalnızca buna izin verir.
  await updateDoc(ref, {
    helpfulBy: isMember ? arrayRemove(params.uid) : arrayUnion(params.uid),
  });
  const next = isMember
    ? current.filter((u) => u !== params.uid)
    : [...current, params.uid];
  return next;
}

export async function submitContentReport(params: {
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
  discussionId?: string;
}): Promise<{ report: ContentReport; autoHidden: boolean }> {
  assertLength(
    params.description.trim(),
    CONTENT_LIMITS.reportDescription,
    "Bildirim açıklaması"
  );

  const deterministicId = `${params.targetType}_${params.targetId}_${params.reportedBy}`;
  const now = new Date().toISOString();

  if (!isFirebaseConfigured || !db) {
    const reports = readLocalList<ContentReport>(REPORTS_STORAGE_KEY, []);
    const duplicate = reports.some(
      (r) =>
        r.id === deterministicId ||
        (r.targetType === params.targetType &&
          r.targetId === params.targetId &&
          r.reportedBy === params.reportedBy)
    );
    if (duplicate) {
      throw new Error("Bu içeriği daha önce zaten bildirdiniz.");
    }

    const report: ContentReport = {
      id: deterministicId,
      targetId: params.targetId,
      targetType: params.targetType,
      courseId: params.courseId,
      courseCode: params.courseCode,
      targetTitle: params.targetTitle,
      targetPreview: params.targetPreview,
      targetAuthorId: params.targetAuthorId,
      targetAuthorName: params.targetAuthorName,
      reportedBy: params.reportedBy,
      reportedByEmail: params.reportedByEmail,
      reason: params.reason,
      description: params.description.trim(),
      status: "pending",
      createdAt: now,
    };
    writeLocalList(REPORTS_STORAGE_KEY, [report, ...reports]);

    let autoHidden = false;
    if (params.targetType === "note") {
      const notes = readLocalList<CommunityNote>(NOTES_STORAGE_KEY, SEED_NOTES);
      const updated = notes.map((n) => {
        if (n.id !== params.targetId) return n;
        const count = n.reportCount + 1;
        const hidden = n.isHidden || count >= AUTO_HIDE_REPORT_THRESHOLD;
        autoHidden = hidden;
        return { ...n, reportCount: count, isHidden: hidden };
      });
      writeLocalList(NOTES_STORAGE_KEY, updated);
    } else if (params.targetType === "discussion") {
      const discs = readLocalList<CourseDiscussion>(
        DISCUSSIONS_STORAGE_KEY,
        SEED_DISCUSSIONS
      );
      const updated = discs.map((d) => {
        if (d.id !== params.targetId) return d;
        const count = d.reportCount + 1;
        const hidden = d.isHidden || count >= AUTO_HIDE_REPORT_THRESHOLD;
        autoHidden = hidden;
        return { ...d, reportCount: count, isHidden: hidden };
      });
      writeLocalList(DISCUSSIONS_STORAGE_KEY, updated);
    } else if (params.targetType === "reply" && params.discussionId) {
      const discs = readLocalList<CourseDiscussion>(
        DISCUSSIONS_STORAGE_KEY,
        SEED_DISCUSSIONS
      );
      const updated = discs.map((d) => {
        if (d.id !== params.discussionId) return d;
        return {
          ...d,
          replies: d.replies.map((r) => {
            if (r.id !== params.targetId) return r;
            const count = r.reportCount + 1;
            const hidden = r.isHidden || count >= AUTO_HIDE_REPORT_THRESHOLD;
            autoHidden = hidden;
            return { ...r, reportCount: count, isHidden: hidden };
          }),
        };
      });
      writeLocalList(DISCUSSIONS_STORAGE_KEY, updated);
    }

    return { report, autoHidden };
  }

  // Firestore mode: atomic batch creates report + increments target reportCount together
  const reportRef = doc(db, "reports", deterministicId);
  const existing = await getDoc(reportRef);
  if (existing.exists()) {
    throw new Error("Bu içeriği daha önce zaten bildirdiniz.");
  }

  const batch = writeBatch(db);
  batch.set(reportRef, {
    targetId: params.targetId,
    targetType: params.targetType,
    courseId: params.courseId,
    courseCode: params.courseCode,
    targetTitle: params.targetTitle,
    targetPreview: params.targetPreview,
    targetAuthorId: params.targetAuthorId,
    targetAuthorName: params.targetAuthorName,
    reportedBy: params.reportedBy,
    reportedByEmail: params.reportedByEmail,
    reason: params.reason,
    description: params.description.trim(),
    status: "pending",
    ...(params.discussionId ? { discussionId: params.discussionId } : {}),
    createdAt: serverTimestamp(),
  });

  let autoHidden = false;
  if (params.targetType === "note" || params.targetType === "discussion") {
    const coll = params.targetType === "note" ? "notes" : "discussions";
    const tRef = doc(db, coll, params.targetId);
    const tSnap = await getDoc(tRef);
    if (tSnap.exists()) {
      const nextCount = (Number(tSnap.data().reportCount) || 0) + 1;
      autoHidden = nextCount >= AUTO_HIDE_REPORT_THRESHOLD;
      batch.update(tRef, {
        reportCount: nextCount,
        isHidden: Boolean(tSnap.data().isHidden) || autoHidden,
      });
    }
  } else if (params.targetType === "reply" && params.discussionId) {
    const replyRef = doc(
      db,
      "discussions",
      params.discussionId,
      "replies",
      params.targetId
    );
    const replySnap = await getDoc(replyRef);
    if (replySnap.exists()) {
      const nextCount = (Number(replySnap.data().reportCount) || 0) + 1;
      autoHidden = nextCount >= AUTO_HIDE_REPORT_THRESHOLD;
      batch.update(replyRef, {
        reportCount: nextCount,
        isHidden: Boolean(replySnap.data().isHidden) || autoHidden,
      });
    }
  } else if (params.targetType === "resource") {
    const resRef = doc(db, "resources", params.targetId);
    const resSnap = await getDoc(resRef);
    if (resSnap.exists()) {
      const nextCount = (Number(resSnap.data().reportCount) || 0) + 1;
      autoHidden = nextCount >= AUTO_HIDE_REPORT_THRESHOLD;
      batch.update(resRef, {
        reportCount: nextCount,
        isHidden: Boolean(resSnap.data().isHidden) || autoHidden,
        ...(autoHidden ? { status: "pending" } : {}),
      });
    }
  }

  await batch.commit();

  const report: ContentReport = {
    id: deterministicId,
    targetId: params.targetId,
    targetType: params.targetType,
    courseId: params.courseId,
    courseCode: params.courseCode,
    targetTitle: params.targetTitle,
    targetPreview: params.targetPreview,
    targetAuthorId: params.targetAuthorId,
    targetAuthorName: params.targetAuthorName,
    reportedBy: params.reportedBy,
    reportedByEmail: params.reportedByEmail,
    reason: params.reason,
    description: params.description.trim(),
    status: "pending",
    ...(params.discussionId ? { discussionId: params.discussionId } : {}),
    createdAt: now,
  };

  return { report, autoHidden };
}

export async function adminResolveReport(params: {
  report: ContentReport;
  action: "approve" | "delete" | "ban";
  adminUid: string;
}): Promise<void> {
  const { report, action, adminUid } = params;
  const now = new Date().toISOString();
  const nextStatus: ContentReport["status"] =
    action === "approve"
      ? "approved"
      : action === "delete"
        ? "deleted"
        : "banned";

  if (!isFirebaseConfigured || !db) {
    // 1. Update reports matching same target
    const reports = readLocalList<ContentReport>(REPORTS_STORAGE_KEY, []);
    const updatedReports = reports.map((r) =>
      r.targetId === report.targetId &&
      r.targetType === report.targetType &&
      r.status === "pending"
        ? { ...r, status: nextStatus, resolvedBy: adminUid, resolvedAt: now }
        : r
    );
    writeLocalList(REPORTS_STORAGE_KEY, updatedReports);

    // 2. Apply content action
    if (report.targetType === "note") {
      const notes = readLocalList<CommunityNote>(NOTES_STORAGE_KEY, SEED_NOTES);
      const nextNotes =
        action === "approve"
          ? notes.map((n) =>
              n.id === report.targetId
                ? { ...n, isHidden: false, reportCount: 0 }
                : n
            )
          : notes.filter((n) => n.id !== report.targetId);
      writeLocalList(NOTES_STORAGE_KEY, nextNotes);
    } else if (report.targetType === "discussion") {
      const discs = readLocalList<CourseDiscussion>(
        DISCUSSIONS_STORAGE_KEY,
        SEED_DISCUSSIONS
      );
      const nextDiscs =
        action === "approve"
          ? discs.map((d) =>
              d.id === report.targetId
                ? { ...d, isHidden: false, reportCount: 0 }
                : d
            )
          : discs.filter((d) => d.id !== report.targetId);
      writeLocalList(DISCUSSIONS_STORAGE_KEY, nextDiscs);
    } else if (report.targetType === "reply") {
      const discs = readLocalList<CourseDiscussion>(
        DISCUSSIONS_STORAGE_KEY,
        SEED_DISCUSSIONS
      );
      const nextDiscs = discs.map((d) => ({
        ...d,
        replies:
          action === "approve"
            ? d.replies.map((r) =>
                r.id === report.targetId
                  ? { ...r, isHidden: false, reportCount: 0 }
                  : r
              )
            : d.replies.filter((r) => r.id !== report.targetId),
      }));
      writeLocalList(DISCUSSIONS_STORAGE_KEY, nextDiscs);
    }

    // 3. Apply user moderation action
    if (action === "delete" && report.targetAuthorId) {
      updateLocalUserModeration(report.targetAuthorId, (u) => ({
        ...u,
        displayName: report.targetAuthorName || u.displayName,
        warningCount: u.warningCount + 1,
      }));
    } else if (action === "ban" && report.targetAuthorId) {
      updateLocalUserModeration(report.targetAuthorId, (u) => ({
        ...u,
        displayName: report.targetAuthorName || u.displayName,
        isBanned: true,
        warningCount: u.warningCount + 1,
      }));
    }
    return;
  }

  // Firestore mode: close all pending reports for this target & apply Firestore-only moderation
  const batch = writeBatch(db);
  const matchingPendingSnap = await getDocs(
    query(
      collection(db, "reports"),
      where("targetId", "==", report.targetId),
      where("targetType", "==", report.targetType),
      where("status", "==", "pending")
    )
  );
  const closedIds = new Set<string>();
  matchingPendingSnap.docs.forEach((repDoc) => {
    closedIds.add(repDoc.id);
    batch.update(repDoc.ref, {
      status: nextStatus,
      resolvedBy: adminUid,
      resolvedAt: now,
    });
  });
  if (!closedIds.has(report.id)) {
    batch.update(doc(db, "reports", report.id), {
      status: nextStatus,
      resolvedBy: adminUid,
      resolvedAt: now,
    });
  }

  if (report.targetType === "note" || report.targetType === "discussion") {
    const coll = report.targetType === "note" ? "notes" : "discussions";
    const tRef = doc(db, coll, report.targetId);
    const tSnap = await getDoc(tRef);
    if (tSnap.exists()) {
      if (action === "approve") {
        batch.update(tRef, { isHidden: false, reportCount: 0 });
      } else {
        batch.delete(tRef);
      }
    }
  } else if (report.targetType === "resource") {
    const rRef = doc(db, "resources", report.targetId);
    const rSnap = await getDoc(rRef);
    if (rSnap.exists()) {
      if (action === "approve") {
        batch.update(rRef, {
          status: "approved",
          isHidden: false,
          reportCount: 0,
        });
      } else {
        batch.delete(rRef);
      }
    }
  } else if (report.targetType === "reply" && report.discussionId) {
    const replyRef = doc(
      db,
      "discussions",
      report.discussionId,
      "replies",
      report.targetId
    );
    const replySnap = await getDoc(replyRef);
    if (replySnap.exists()) {
      if (action === "approve") {
        batch.update(replyRef, { isHidden: false, reportCount: 0 });
      } else {
        batch.delete(replyRef);
      }
    }
  }

  if ((action === "delete" || action === "ban") && report.targetAuthorId) {
    const userRef = doc(db, "users", report.targetAuthorId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      batch.update(userRef, {
        ...(action === "ban" ? { isBanned: true } : {}),
        warningCount: increment(1),
      });
    }
  }

  await batch.commit();
}
