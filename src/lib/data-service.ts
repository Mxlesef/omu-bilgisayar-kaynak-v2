import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  addDoc,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import {
  detectResourceProvider,
  RESOURCE_PROVIDER_META,
  validateSafeHttpsUrl,
} from "./resource-links";
import {
  OMU_COURSES,
  OMU_TOPICS,
  OMU_QUESTIONS,
  INITIAL_EXTERNAL_RESOURCES,
} from "@/data";
import type {
  Course,
  Difficulty,
  ExamType,
  ExternalResource,
  Question,
  QuestionOption,
  SourceCategory,
  SourceCitation,
  Topic,
} from "@/types/curriculum";

export interface CurriculumDataset {
  courses: Course[];
  topics: Topic[];
  questions: Question[];
  resources: ExternalResource[];
  sourceMode: "firestore" | "local";
}

const VALID_SOURCE_CATEGORIES = new Set<SourceCategory>([
  "omu-notu",
  "mit-ocw",
  "ders-kitabi",
  "cikmis-soru",
  "akademik-makale",
  "topluluk",
]);

const VALID_DIFFICULTIES = new Set<Difficulty>(["kolay", "orta", "zor"]);

const VALID_EXAM_TYPES = new Set<ExamType>([
  "vize",
  "final",
  "quiz",
  "calisma",
]);

function toSourceCategory(val: unknown): SourceCategory {
  return typeof val === "string" &&
    VALID_SOURCE_CATEGORIES.has(val as SourceCategory)
    ? (val as SourceCategory)
    : "topluluk";
}

function toDifficulty(val: unknown): Difficulty {
  return typeof val === "string" && VALID_DIFFICULTIES.has(val as Difficulty)
    ? (val as Difficulty)
    : "orta";
}

function toExamType(val: unknown): ExamType {
  return typeof val === "string" && VALID_EXAM_TYPES.has(val as ExamType)
    ? (val as ExamType)
    : "calisma";
}

function toStringArray(val: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(val)) return fallback;
  return val.filter((item): item is string => typeof item === "string");
}

function normalizeSourceCitation(
  raw: unknown,
  fallbackId: string,
  fallbackTitle: string,
  fallbackAuthor: string
): SourceCitation {
  if (!raw || typeof raw !== "object") {
    return {
      id: fallbackId,
      title: fallbackTitle,
      author: fallbackAuthor,
      category: "topluluk",
    };
  }
  const obj = raw as Record<string, unknown>;
  return {
    id:
      typeof obj.id === "string" && obj.id.length > 0 ? obj.id : fallbackId,
    title:
      typeof obj.title === "string" && obj.title.length > 0
        ? obj.title
        : fallbackTitle,
    author:
      typeof obj.author === "string" && obj.author.length > 0
        ? obj.author
        : fallbackAuthor,
    category: toSourceCategory(obj.category),
    ...(typeof obj.year === "number" ? { year: obj.year } : {}),
    ...(typeof obj.url === "string" && obj.url.length > 0
      ? { url: obj.url }
      : {}),
    ...(typeof obj.note === "string" && obj.note.length > 0
      ? { note: obj.note }
      : {}),
  };
}

export function normalizeCourse(
  id: string,
  raw: Record<string, unknown>
): Course {
  const yearNum = Number(raw.year);
  const year: 1 | 2 | 3 | 4 =
    yearNum === 1 || yearNum === 2 || yearNum === 3 || yearNum === 4
      ? yearNum
      : 1;
  const semNum = Number(raw.semester);
  const semester: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 =
    semNum >= 1 && semNum <= 8
      ? (semNum as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8)
      : 1;

  const rawSources = Array.isArray(raw.sources)
    ? raw.sources.map((s, idx) =>
        normalizeSourceCitation(
          s,
          `csrc-${id}-${idx}`,
          "Ders Kaynağı",
          "OMÜ Bilgisayar Mühendisliği"
        )
      )
    : [];

  const VALID_DOMAINS = new Set<Course["domain"]>([
    "Temel Bilimler",
    "Programlama & Yazılım",
    "Teori & Algoritma",
    "Donanım & Sistem",
    "Veri & Ağ",
    "Seçmeli & Tasarım",
  ]);
  const domain =
    typeof raw.domain === "string" &&
    VALID_DOMAINS.has(raw.domain as Course["domain"])
      ? (raw.domain as Course["domain"])
      : undefined;

  return {
    id,
    slug: typeof raw.slug === "string" && raw.slug ? raw.slug : id,
    code:
      typeof raw.code === "string" && raw.code
        ? raw.code
        : id.toUpperCase(),
    name: typeof raw.name === "string" && raw.name ? raw.name : id,
    englishName:
      typeof raw.englishName === "string" && raw.englishName
        ? raw.englishName
        : typeof raw.name === "string"
          ? raw.name
          : id,
    year,
    semester,
    term: raw.term === "Bahar" ? "Bahar" : "Güz",
    ects: typeof raw.ects === "number" ? raw.ects : 5,
    credits: typeof raw.credits === "number" ? raw.credits : 3,
    type: raw.type === "Teknik Seçmeli" ? "Teknik Seçmeli" : "Zorunlu",
    ...(domain ? { domain } : {}),
    description: typeof raw.description === "string" ? raw.description : "",
    prerequisites: toStringArray(raw.prerequisites),
    learningOutcomes: toStringArray(raw.learningOutcomes),
    sources: rawSources,
    accentColor:
      typeof raw.accentColor === "string" && raw.accentColor
        ? raw.accentColor
        : "#2563eb",
  };
}

export function normalizeTopic(
  id: string,
  raw: Record<string, unknown>
): Topic {
  const authorName =
    typeof raw.authorName === "string" && raw.authorName.trim()
      ? raw.authorName.trim()
      : typeof raw.createdBy === "string" && raw.createdBy.trim()
        ? raw.createdBy.trim()
        : "OMÜ Öğrencisi";

  const normalizedSources =
    Array.isArray(raw.sources) && raw.sources.length > 0
      ? raw.sources.map((s, idx) =>
          normalizeSourceCitation(
            s,
            `src-${id}-${idx}`,
            "Topluluk Konu Katkısı",
            authorName
          )
        )
      : [
          {
            id: `src-${id}`,
            title: "Topluluk Konu Katkısı",
            author: authorName,
            category: "topluluk" as SourceCategory,
          },
        ];

  const tags = toStringArray(raw.tags);

  const status: Topic["status"] =
    raw.status === "pending" || raw.status === "rejected"
      ? raw.status
      : "approved";

  return {
    id,
    courseId: typeof raw.courseId === "string" ? raw.courseId : "",
    order: typeof raw.order === "number" ? raw.order : 99,
    title: typeof raw.title === "string" ? raw.title : "Konu Başlığı",
    summary: typeof raw.summary === "string" ? raw.summary : "",
    estimatedMinutes:
      typeof raw.estimatedMinutes === "number" ? raw.estimatedMinutes : 15,
    difficulty: toDifficulty(raw.difficulty),
    tags: tags.length > 0 ? tags : ["Katkı"],
    sources: normalizedSources,
    contentMarkdown:
      typeof raw.contentMarkdown === "string" ? raw.contentMarkdown : "",
    ...(Array.isArray(raw.keyFormulas)
      ? { keyFormulas: toStringArray(raw.keyFormulas) }
      : {}),
    createdBy: authorName,
    status,
  };
}

export function normalizeQuestion(
  id: string,
  raw: Record<string, unknown>
): Question {
  const authorName =
    typeof raw.authorName === "string" && raw.authorName.trim()
      ? raw.authorName.trim()
      : typeof raw.createdBy === "string" && raw.createdBy.trim()
        ? raw.createdBy.trim()
        : "OMÜ Öğrencisi";

  const validLabels = new Set(["A", "B", "C", "D", "E"]);
  const rawOptions = Array.isArray(raw.options)
    ? raw.options
        .filter(
          (o): o is QuestionOption =>
            Boolean(o) &&
            typeof o === "object" &&
            typeof (o as QuestionOption).label === "string" &&
            validLabels.has((o as QuestionOption).label) &&
            typeof (o as QuestionOption).text === "string"
        )
        .map((o) => ({ label: o.label, text: o.text }))
    : undefined;

  const options = rawOptions && rawOptions.length > 0 ? rawOptions : undefined;
  const correctOption =
    typeof raw.correctOption === "string" && validLabels.has(raw.correctOption)
      ? (raw.correctOption as QuestionOption["label"])
      : undefined;

  const status: Question["status"] =
    raw.status === "pending" || raw.status === "rejected"
      ? raw.status
      : "approved";

  return {
    id,
    courseId: typeof raw.courseId === "string" ? raw.courseId : "",
    ...(typeof raw.topicId === "string" && raw.topicId
      ? { topicId: raw.topicId }
      : {}),
    type:
      raw.type === "klasik"
        ? "klasik"
        : options
          ? "coktan-secmeli"
          : "klasik",
    difficulty: toDifficulty(raw.difficulty),
    examType: toExamType(raw.examType ?? raw.sourceType),
    source: normalizeSourceCitation(
      raw.source,
      `qsrc-${id}`,
      "Topluluk Sorusu",
      authorName
    ),
    promptMarkdown:
      typeof raw.promptMarkdown === "string" ? raw.promptMarkdown : "",
    ...(options ? { options } : {}),
    ...(correctOption ? { correctOption } : {}),
    explanationMarkdown:
      typeof raw.explanationMarkdown === "string"
        ? raw.explanationMarkdown
        : typeof raw.solutionMarkdown === "string"
          ? raw.solutionMarkdown
          : "",
    ...(typeof raw.points === "number" ? { points: raw.points } : {}),
    createdBy: authorName,
    status,
  };
}

function mergeById<T extends { id: string }>(defaults: T[], remote: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of defaults) {
    map.set(item.id, item);
  }
  for (const item of remote) {
    map.set(item.id, item);
  }
  return Array.from(map.values());
}

function toDateLabel(value: unknown): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date })
      .toDate()
      .toISOString()
      .slice(0, 10);
  }
  if (typeof value === "string" && value.length > 0) return value.slice(0, 10);
  return new Date().toISOString().slice(0, 10);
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

export async function loadCurriculumDataset(): Promise<CurriculumDataset> {
  if (!isFirebaseConfigured || !db) {
    return {
      courses: OMU_COURSES,
      topics: OMU_TOPICS,
      questions: OMU_QUESTIONS,
      resources: INITIAL_EXTERNAL_RESOURCES,
      sourceMode: "local",
    };
  }

  try {
    const [coursesSnap, topicsSnap, questionsSnap, resourcesSnap] =
      await withTimeout(
        Promise.all([
          getDocs(collection(db, "courses")),
          getDocs(
            query(collection(db, "topics"), where("status", "==", "approved"))
          ),
          getDocs(
            query(collection(db, "questions"), where("status", "==", "approved"))
          ),
          getDocs(
            query(collection(db, "resources"), where("status", "==", "approved"))
          ),
        ]),
        4500
      );

    const fbCourses = coursesSnap.docs.map((d) =>
      normalizeCourse(d.id, d.data() as Record<string, unknown>)
    );
    const fbTopics = topicsSnap.docs
      .map((d) => normalizeTopic(d.id, d.data() as Record<string, unknown>))
      .filter((t) => t.status === "approved");
    const fbQuestions = questionsSnap.docs
      .map((d) => normalizeQuestion(d.id, d.data() as Record<string, unknown>))
      .filter((q) => q.status === "approved");
    const fbResources: ExternalResource[] = resourcesSnap.docs
      .map((d) => {
        const data = d.data();
        const rawUrl = String(data.url || "");
        const provider =
          (typeof data.provider === "string"
            ? (data.provider as ExternalResource["provider"])
            : undefined) || detectResourceProvider(rawUrl);
        return {
          id: d.id,
          courseId: String(data.courseId || ""),
          ...(typeof data.courseCode === "string" && data.courseCode
            ? { courseCode: data.courseCode }
            : {}),
          ...(typeof data.semester === "number" &&
          data.semester >= 1 &&
          data.semester <= 8
            ? { semester: data.semester as Course["semester"] }
            : {}),
          ...(typeof data.resourceType === "string"
            ? {
                resourceType:
                  data.resourceType as ExternalResource["resourceType"],
              }
            : {}),
          title: String(data.title || ""),
          description: String(data.description || ""),
          category: toSourceCategory(data.category),
          fileName:
            typeof data.fileName === "string" && data.fileName.length > 0
              ? data.fileName
              : RESOURCE_PROVIDER_META[provider].label,
          fileSizeLabel:
            typeof data.fileSizeLabel === "string" &&
            data.fileSizeLabel.length > 0
              ? data.fileSizeLabel
              : `${RESOURCE_PROVIDER_META[provider].label} Bağlantısı`,
          url: rawUrl,
          uploadedBy: String(
            data.uploadedBy || data.authorName || "OMÜ Öğrencisi"
          ),
          createdAt: toDateLabel(data.createdAt),
          ...(typeof data.updatedAt === "string" && data.updatedAt
            ? { updatedAt: data.updatedAt.slice(0, 10) }
            : {}),
          provider,
          authorId:
            typeof data.authorId === "string" ? data.authorId : undefined,
          status:
            data.status === "pending" || data.status === "rejected"
              ? (data.status as ExternalResource["status"])
              : "approved",
          reportCount:
            typeof data.reportCount === "number" ? data.reportCount : 0,
          isHidden: Boolean(data.isHidden),
        };
      })
      .filter((r) => r.status === "approved" && !r.isHidden);

    const hasRemoteDocs =
      fbCourses.length +
        fbTopics.length +
        fbQuestions.length +
        fbResources.length >
      0;

    return {
      courses: mergeById(OMU_COURSES, fbCourses),
      topics: mergeById(OMU_TOPICS, fbTopics),
      questions: mergeById(OMU_QUESTIONS, fbQuestions),
      resources: mergeById(INITIAL_EXTERNAL_RESOURCES, fbResources),
      sourceMode: hasRemoteDocs ? "firestore" : "local",
    };
  } catch {
    return {
      courses: OMU_COURSES,
      topics: OMU_TOPICS,
      questions: OMU_QUESTIONS,
      resources: INITIAL_EXTERNAL_RESOURCES,
      sourceMode: "local",
    };
  }
}

export async function seedFirestoreFromLocal(
  adminUid = "system-omu-admin"
): Promise<{
  seededCourses: number;
  seededTopics: number;
  seededQuestions: number;
}> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase yapılandırılmamış.");
  }

  const firestore = db;
  const ops: Array<{
    ref: ReturnType<typeof doc>;
    data: Record<string, unknown>;
  }> = [];

  for (const course of OMU_COURSES) {
    ops.push({
      ref: doc(firestore, "courses", course.id),
      data: { ...course, createdAt: serverTimestamp() },
    });
  }
  for (const topic of OMU_TOPICS) {
    ops.push({
      ref: doc(firestore, "topics", topic.id),
      data: {
        ...topic,
        authorId: adminUid,
        authorName: topic.createdBy || "OMÜ Bilgisayar Mühendisliği",
        status: "approved",
        createdAt: serverTimestamp(),
      },
    });
  }
  for (const q of OMU_QUESTIONS) {
    ops.push({
      ref: doc(firestore, "questions", q.id),
      data: {
        ...q,
        authorId: adminUid,
        authorName: q.createdBy || "OMÜ Bilgisayar Mühendisliği",
        status: "approved",
        createdAt: serverTimestamp(),
      },
    });
  }

  // Firestore writeBatch limit is 500 operations; chunk at 450 for safety
  const BATCH_CHUNK_SIZE = 450;
  for (let i = 0; i < ops.length; i += BATCH_CHUNK_SIZE) {
    const chunk = ops.slice(i, i + BATCH_CHUNK_SIZE);
    const batch = writeBatch(firestore);
    for (const op of chunk) {
      batch.set(op.ref, op.data, { merge: true });
    }
    await batch.commit();
  }

  return {
    seededCourses: OMU_COURSES.length,
    seededTopics: OMU_TOPICS.length,
    seededQuestions: OMU_QUESTIONS.length,
  };
}

export async function createExternalResourceLink(params: {
  courseId: string;
  resourceUrl: string;
  title: string;
  description: string;
  category: SourceCategory;
  authorId: string;
  authorName: string;
  isAdmin?: boolean;
}): Promise<ExternalResource> {
  const validation = validateSafeHttpsUrl(params.resourceUrl);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const nowDate = new Date().toISOString().slice(0, 10);
  const nextStatus: ExternalResource["status"] =
    !isFirebaseConfigured || !db || params.isAdmin ? "approved" : "pending";

  const baseResource: Omit<ExternalResource, "id"> = {
    courseId: params.courseId,
    title: params.title.trim(),
    description: params.description.trim(),
    category: params.category,
    provider: validation.provider,
    fileName: validation.providerLabel,
    fileSizeLabel: `${validation.providerLabel} Bağlantısı`,
    url: validation.normalizedUrl,
    authorId: params.authorId,
    uploadedBy: params.authorName,
    createdAt: nowDate,
    status: nextStatus,
    reportCount: 0,
    isHidden: false,
  };

  if (!isFirebaseConfigured || !db) {
    return {
      id: `local-res-${Date.now()}`,
      ...baseResource,
    };
  }

  const docRef = await addDoc(collection(db, "resources"), {
    courseId: baseResource.courseId,
    title: baseResource.title,
    description: baseResource.description,
    category: baseResource.category,
    provider: baseResource.provider,
    fileName: baseResource.fileName,
    fileSizeLabel: baseResource.fileSizeLabel,
    url: baseResource.url,
    authorId: params.authorId,
    authorName: params.authorName,
    uploadedBy: params.authorName,
    status: nextStatus,
    reportCount: 0,
    isHidden: false,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...baseResource,
  };
}

export interface PendingSubmission {
  id: string;
  kind: "topic" | "question" | "resource";
  courseId: string;
  title: string;
  preview: string;
  url?: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export async function fetchPendingSubmissions(): Promise<PendingSubmission[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const [topicsSnap, questionsSnap, resourcesSnap] = await Promise.all([
    getDocs(query(collection(firestore, "topics"), where("status", "==", "pending"))),
    getDocs(
      query(collection(firestore, "questions"), where("status", "==", "pending"))
    ),
    getDocs(
      query(collection(firestore, "resources"), where("status", "==", "pending"))
    ),
  ]);

  const items: PendingSubmission[] = [];

  for (const d of topicsSnap.docs) {
    const data = d.data();
    items.push({
      id: d.id,
      kind: "topic",
      courseId: String(data.courseId || ""),
      title: String(data.title || "Konu Katkısı"),
      preview: String(data.summary || data.contentMarkdown || "").slice(0, 220),
      authorId: String(data.authorId || ""),
      authorName: String(data.authorName || "OMÜ Öğrencisi"),
      createdAt: toDateLabel(data.createdAt),
    });
  }

  for (const d of questionsSnap.docs) {
    const data = d.data();
    items.push({
      id: d.id,
      kind: "question",
      courseId: String(data.courseId || ""),
      title: `Soru (${String(data.difficulty || "orta")})`,
      preview: String(data.promptMarkdown || "").slice(0, 220),
      authorId: String(data.authorId || ""),
      authorName: String(data.authorName || "OMÜ Öğrencisi"),
      createdAt: toDateLabel(data.createdAt),
    });
  }

  for (const d of resourcesSnap.docs) {
    const data = d.data();
    items.push({
      id: d.id,
      kind: "resource",
      courseId: String(data.courseId || ""),
      title: String(data.title || "Harici Kaynak"),
      preview: String(data.description || ""),
      url: typeof data.url === "string" ? data.url : undefined,
      authorId: String(data.authorId || ""),
      authorName: String(data.authorName || data.uploadedBy || "OMÜ Öğrencisi"),
      createdAt: toDateLabel(data.createdAt),
    });
  }

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function moderateSubmission(params: {
  id: string;
  kind: "topic" | "question" | "resource";
  decision: "approved" | "rejected";
}): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const coll =
    params.kind === "topic"
      ? "topics"
      : params.kind === "question"
        ? "questions"
        : "resources";
  const ref = doc(db, coll, params.id);
  if (params.decision === "rejected") {
    await deleteDoc(ref);
    return;
  }
  await updateDoc(ref, {
    status: "approved",
    ...(params.kind === "resource" ? { isHidden: false, reportCount: 0 } : {}),
    updatedAt: serverTimestamp(),
  });
}
