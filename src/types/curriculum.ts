import type { ResourceProvider } from "@/lib/resource-links";

export type { ResourceProvider };

export type SourceCategory =
  | "omu-notu"
  | "mit-ocw"
  | "ders-kitabi"
  | "cikmis-soru"
  | "akademik-makale"
  | "topluluk";

export type Difficulty = "kolay" | "orta" | "zor";

export type DifficultySort = "default" | "easy-to-hard" | "hard-to-easy";

export type ExamType = "vize" | "final" | "quiz" | "calisma";

export type ResourceType =
  | "Ders Notu"
  | "Çıkmış Sorular"
  | "Kod Örneği"
  | "Özet";

export type CourseDomain =
  | "Temel Bilimler"
  | "Programlama & Yazılım"
  | "Teori & Algoritma"
  | "Donanım & Sistem"
  | "Veri & Ağ"
  | "Seçmeli & Tasarım";

export interface SourceCitation {
  id: string;
  title: string;
  author: string;
  category: SourceCategory;
  year?: number;
  url?: string;
  note?: string;
}

export interface Course {
  id: string;
  slug: string;
  code: string;
  name: string;
  englishName: string;
  year: 1 | 2 | 3 | 4;
  semester: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  term: "Güz" | "Bahar";
  ects: number;
  credits: number;
  type: "Zorunlu" | "Teknik Seçmeli";
  domain?: CourseDomain;
  description: string;
  prerequisites: string[];
  learningOutcomes: string[];
  sources: SourceCitation[];
  accentColor: string;
}

export interface Topic {
  id: string;
  courseId: string;
  order: number;
  title: string;
  summary: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  tags: string[];
  sources: SourceCitation[];
  contentMarkdown: string;
  keyFormulas?: string[];
  createdBy?: string;
  status?: "approved" | "pending" | "rejected";
}

export interface QuestionOption {
  label: "A" | "B" | "C" | "D" | "E";
  text: string;
}

export interface Question {
  id: string;
  courseId: string;
  topicId?: string;
  type: "coktan-secmeli" | "klasik";
  difficulty: Difficulty;
  examType: ExamType;
  source: SourceCitation;
  promptMarkdown: string;
  options?: QuestionOption[];
  correctOption?: "A" | "B" | "C" | "D" | "E";
  explanationMarkdown: string;
  points?: number;
  createdBy?: string;
  status?: "approved" | "pending" | "rejected";
}

export interface ExternalResource {
  id: string;
  courseId: string;
  courseCode?: string;
  semester?: Course["semester"];
  resourceType?: ResourceType;
  title: string;
  description: string;
  category: SourceCategory;
  fileName: string;
  fileSizeLabel: string;
  url: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt?: string;
  provider?: ResourceProvider;
  authorId?: string;
  status?: "approved" | "pending" | "rejected";
  reportCount?: number;
  isHidden?: boolean;
}

export interface SemesterGroup {
  semester: Course["semester"];
  year: Course["year"];
  term: Course["term"];
  label: string;
  courses: Course[];
}

export interface QuizHistoryEntry {
  id: string;
  courseId?: string;
  courseCode?: string;
  title: string;
  date: string;
  score: number;
  total: number;
  correctIds: string[];
  wrongIds: string[];
}

export interface SolvedQuestionResult {
  selected: string;
  isCorrect: boolean;
  answeredAt: string;
}

export interface UserProgress {
  completedTopicIds: string[];
  bookmarkedTopicIds: string[];
  bookmarkedQuestionIds: string[];
  quizHistory: QuizHistoryEntry[];
  solvedQuestionResults: Record<string, SolvedQuestionResult>;
}

export const SOURCE_CATEGORY_META: Record<
  SourceCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    hexColor: string;
    hexBg: string;
  }
> = {
  "omu-notu": {
    label: "OMÜ Ders Notu",
    shortLabel: "OMÜ Notu",
    description: "Ondokuz Mayıs Üniversitesi Bilgisayar Mühendisliği ders notları ve slaytları",
    badgeClass:
      "bg-rose-50/90 text-[#9F1239] border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    hexColor: "#9F1239",
    hexBg: "#FFF1F2",
  },
  "mit-ocw": {
    label: "MIT OCW",
    shortLabel: "MIT OCW",
    description: "MIT OpenCourseWare ders materyalleri ve problem setleri",
    badgeClass:
      "bg-sky-50/90 text-sky-900 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    hexColor: "#18181B",
    hexBg: "#F4F4F5",
  },
  "ders-kitabi": {
    label: "Referans Kitap",
    shortLabel: "Kitap",
    description: "CLRS, Silberschatz, Kurose-Ross, Tanenbaum, Sipser vb. standart ders kitapları",
    badgeClass:
      "bg-stone-100/90 text-stone-700 border-stone-200/90 dark:bg-stone-800/80 dark:text-stone-300 dark:border-stone-700",
    hexColor: "#18181B",
    hexBg: "#F4F4F5",
  },
  "cikmis-soru": {
    label: "Çıkmış Soru",
    shortLabel: "Çıkmış",
    description: "Önceki dönemlerin vize, final ve bütünleme sınav soruları",
    badgeClass:
      "bg-amber-50/95 text-amber-900 border-amber-200/90 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    hexColor: "#9F1239",
    hexBg: "#FFF1F2",
  },
  "akademik-makale": {
    label: "Akademik Makale",
    shortLabel: "Makale",
    description: "Hakemli dergi ve konferans bildirileri, teknik raporlar",
    badgeClass:
      "bg-indigo-50/90 text-indigo-900 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
    hexColor: "#27272A",
    hexBg: "#F4F4F5",
  },
  topluluk: {
    label: "Topluluk Katkısı",
    shortLabel: "Topluluk",
    description: "Öğrenciler ve asistanlar tarafından eklenen onaylı çalışma notları",
    badgeClass:
      "bg-emerald-50/90 text-emerald-900 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    hexColor: "#3F3F46",
    hexBg: "#FAFAFA",
  },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; badgeClass: string }
> = {
  kolay: {
    label: "Kolay",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200/90 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  orta: {
    label: "Orta",
    badgeClass:
      "bg-amber-50 text-amber-900 border-amber-200/90 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  zor: {
    label: "Zor",
    badgeClass:
      "bg-rose-50 text-[#9F1239] border-rose-200/90 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
};

export const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  kolay: 1,
  orta: 2,
  zor: 3,
};

export const DIFFICULTY_SORT_OPTIONS: ReadonlyArray<{
  value: DifficultySort;
  label: string;
}> = [
  { value: "default", label: "Varsayılan Sıra" },
  { value: "easy-to-hard", label: "Kolaydan Zora" },
  { value: "hard-to-easy", label: "Zordan Kolaya" },
];

export const EXAM_TYPE_META: Record<ExamType, { label: string }> = {
  vize: { label: "Vize" },
  final: { label: "Final" },
  quiz: { label: "Quiz" },
  calisma: { label: "Çalışma Sorusu" },
};

export const RESOURCE_TYPE_META: Record<
  ResourceType,
  {
    label: string;
    shortLabel: string;
    defaultCategory: SourceCategory;
    badgeClass: string;
  }
> = {
  "Ders Notu": {
    label: "Ders Notu",
    shortLabel: "Not",
    defaultCategory: "omu-notu",
    badgeClass:
      "border-white/10 bg-white/5 text-foreground",
  },
  "Çıkmış Sorular": {
    label: "Çıkmış Sorular",
    shortLabel: "Çıkmış",
    defaultCategory: "cikmis-soru",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  "Kod Örneği": {
    label: "Kod Örneği",
    shortLabel: "Kod",
    defaultCategory: "topluluk",
    badgeClass:
      "border-accent/30 bg-accent/10 text-accent",
  },
  Özet: {
    label: "Özet",
    shortLabel: "Özet",
    defaultCategory: "omu-notu",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
};

export const COURSE_DOMAIN_META: Record<
  CourseDomain,
  { label: string; description: string }
> = {
  "Temel Bilimler": {
    label: "Temel Bilimler",
    description: "Matematik, fizik, lineer cebir ve olasılık-istatistik temelleri",
  },
  "Programlama & Yazılım": {
    label: "Programlama & Yazılım",
    description: "Algoritmik programlama, OOP ve yazılım mühendisliği pratikleri",
  },
  "Teori & Algoritma": {
    label: "Teori & Algoritma",
    description: "Ayrık matematik, veri yapıları, algoritma analizi ve otomata teorisi",
  },
  "Donanım & Sistem": {
    label: "Donanım & Sistem",
    description: "Sayısal tasarım, bilgisayar mimarisi, işletim sistemleri ve gömülü sistemler",
  },
  "Veri & Ağ": {
    label: "Veri & Ağ",
    description: "Veritabanı yönetim sistemleri ve bilgisayar ağları",
  },
  "Seçmeli & Tasarım": {
    label: "Seçmeli & Tasarım",
    description: "Bitirme projesi ve alan odaklı teknik seçmeli dersler",
  },
};
