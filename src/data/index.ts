import { OMU_COURSES } from "./courses";
import { ALL_OMU_TOPICS } from "./topics";
import { OMU_QUESTIONS as BASE_QUESTIONS } from "./questions";
import { QUESTIONS_EXTRA } from "./questions-extra";
import { CURATED_RESOURCES, defineResource } from "./resources";
import type {
  Course,
  CourseDomain,
  ExternalResource,
  Question,
  ResourceType,
  SemesterGroup,
  Topic,
} from "@/types/curriculum";

export const OMU_TOPICS: Topic[] = ALL_OMU_TOPICS;

export const OMU_QUESTIONS: Question[] = [
  ...BASE_QUESTIONS,
  ...QUESTIONS_EXTRA,
];

export const INITIAL_EXTERNAL_RESOURCES: ExternalResource[] = CURATED_RESOURCES;

export { OMU_COURSES, CURATED_RESOURCES, defineResource };

export const OMU_SEMESTERS: SemesterGroup[] = (
  [1, 2, 3, 4, 5, 6, 7, 8] as const
).map((semester) => {
  const courses = OMU_COURSES.filter((c) => c.semester === semester);
  const year = Math.ceil(semester / 2) as Course["year"];
  const term: Course["term"] = semester % 2 === 1 ? "Güz" : "Bahar";
  return {
    semester,
    year,
    term,
    label: `${year}. Sınıf · ${semester}. Yarıyıl (${term})`,
    courses,
  };
});

export function getCourseBySlug(slug: string): Course | undefined {
  return OMU_COURSES.find((c) => c.slug === slug || c.id === slug);
}

export function getCourseByCode(code: string): Course | undefined {
  const normalized = code.trim().toLocaleUpperCase("tr-TR");
  return OMU_COURSES.find(
    (c) => c.code.toLocaleUpperCase("tr-TR") === normalized
  );
}

export function getTopicsForCourse(courseId: string): Topic[] {
  return OMU_TOPICS.filter((t) => t.courseId === courseId).sort(
    (a, b) => a.order - b.order
  );
}

export function getQuestionsForCourse(courseId: string): Question[] {
  return OMU_QUESTIONS.filter((q) => q.courseId === courseId);
}

export function getResourcesForCourse(courseId: string): ExternalResource[] {
  return INITIAL_EXTERNAL_RESOURCES.filter((r) => r.courseId === courseId);
}

export function getCoursesBySemester(
  semester: Course["semester"]
): Course[] {
  return OMU_COURSES.filter((c) => c.semester === semester);
}

export function getCoursesByDomain(domain: CourseDomain): Course[] {
  return OMU_COURSES.filter((c) => c.domain === domain);
}

export function getResourcesByType(
  resourceType: ResourceType
): ExternalResource[] {
  return INITIAL_EXTERNAL_RESOURCES.filter(
    (r) => r.resourceType === resourceType
  );
}

export function getCurriculumSummary() {
  return {
    totalCourses: OMU_COURSES.length,
    totalTopics: OMU_TOPICS.length,
    totalQuestions: OMU_QUESTIONS.length,
    totalResources: INITIAL_EXTERNAL_RESOURCES.length,
    totalEcts: OMU_COURSES.reduce((acc, c) => acc + c.ects, 0),
  };
}
