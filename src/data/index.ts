import { OMU_COURSES } from "./courses";
import { ALL_OMU_TOPICS } from "./topics";
import { OMU_QUESTIONS as BASE_QUESTIONS } from "./questions";
import { QUESTIONS_EXTRA } from "./questions-extra";
import type { Course, Topic, Question, ExternalResource } from "@/types/curriculum";

export const OMU_TOPICS: Topic[] = ALL_OMU_TOPICS;

export const OMU_QUESTIONS: Question[] = [
  ...BASE_QUESTIONS,
  ...QUESTIONS_EXTRA,
];

export const INITIAL_EXTERNAL_RESOURCES: ExternalResource[] = [
  {
    id: "ext-bil203-1",
    courseId: "bil203",
    title: "BİL203 Veri Yapıları – Hafta 1-14 Birleşik Ders Özeti",
    description:
      "Bağlı listeler, ağaçlar, heap ve hashing özet çalışma föyü (PDF stüdyosundan üretilebilir).",
    category: "omu-notu",
    fileName: "OMU-BIL203-Ders-Ozeti.pdf",
    fileSizeLabel: "1.4 MB",
    url: "#pdf-studio",
    uploadedBy: "OMÜ Bilgisayar Mühendisliği Arşivi",
    createdAt: "2025-10-12",
  },
  {
    id: "ext-bil204-1",
    courseId: "bil204",
    title: "MIT 6.046J Dinamik Programlama & Amortize Analiz Ek Notu",
    description: "Master Teoremi ve DP örnek çözümleri.",
    category: "mit-ocw",
    fileName: "MIT-6046J-DP-Notes.pdf",
    fileSizeLabel: "2.1 MB",
    url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/",
    uploadedBy: "MIT OpenCourseWare",
    createdAt: "2025-11-04",
  },
  {
    id: "ext-bil311-1",
    courseId: "bil311",
    title: "OSTEP – Sanal Bellek ve Eşzamanlılık Özet Bölümleri",
    description: "Sayfalama, TLB ve semafor kalıpları.",
    category: "akademik-makale",
    fileName: "OSTEP-Concurrency-VM.pdf",
    fileSizeLabel: "1.8 MB",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    uploadedBy: "OSTEP Açık Kitap",
    createdAt: "2025-09-20",
  },
];

export { OMU_COURSES };

export function getCourseBySlug(slug: string): Course | undefined {
  return OMU_COURSES.find((c) => c.slug === slug || c.id === slug);
}

export function getTopicsForCourse(courseId: string): Topic[] {
  return OMU_TOPICS.filter((t) => t.courseId === courseId).sort(
    (a, b) => a.order - b.order
  );
}

export function getQuestionsForCourse(courseId: string): Question[] {
  return OMU_QUESTIONS.filter((q) => q.courseId === courseId);
}
