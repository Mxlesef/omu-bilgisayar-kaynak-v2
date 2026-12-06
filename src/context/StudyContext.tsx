"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "./AuthContext";
import {
  loadCurriculumDataset,
  normalizeQuestion,
  normalizeTopic,
} from "@/lib/data-service";
import {
  INITIAL_EXTERNAL_RESOURCES,
  OMU_COURSES,
  OMU_QUESTIONS,
  OMU_TOPICS,
} from "@/data";
import type {
  Course,
  ExternalResource,
  Question,
  QuizHistoryEntry,
  Topic,
  UserProgress,
} from "@/types/curriculum";

const PROGRESS_STORAGE_KEY = "omu-cs-progress-v1";
const CUSTOM_TOPICS_KEY = "omu-cs-custom-topics-v1";
const CUSTOM_QUESTIONS_KEY = "omu-cs-custom-questions-v1";
const CUSTOM_RESOURCES_KEY = "omu-cs-custom-resources-v1";

const DEFAULT_PROGRESS: UserProgress = {
  completedTopicIds: [],
  bookmarkedTopicIds: [],
  bookmarkedQuestionIds: [],
  quizHistory: [],
  solvedQuestionResults: {},
};

interface StudyContextValue {
  courses: Course[];
  topics: Topic[];
  questions: Question[];
  resources: ExternalResource[];
  dataMode: "firestore" | "local";
  progress: UserProgress;
  syncStatus: "local" | "syncing" | "synced";
  toggleTopicCompleted: (topicId: string) => void;
  toggleTopicBookmark: (topicId: string) => void;
  toggleQuestionBookmark: (questionId: string) => void;
  recordQuestionAnswer: (
    questionId: string,
    selected: string,
    isCorrect: boolean
  ) => void;
  addQuizHistory: (entry: QuizHistoryEntry) => void;
  addCustomTopic: (topic: Topic) => void;
  addCustomQuestion: (question: Question) => void;
  addCustomResource: (resource: ExternalResource) => void;
  resetProgress: () => void;
  refreshDataset: () => Promise<void>;
}

const StudyContext = createContext<StudyContextValue>({
  courses: OMU_COURSES,
  topics: OMU_TOPICS,
  questions: OMU_QUESTIONS,
  resources: INITIAL_EXTERNAL_RESOURCES,
  dataMode: "local",
  progress: DEFAULT_PROGRESS,
  syncStatus: "local",
  toggleTopicCompleted: () => {},
  toggleTopicBookmark: () => {},
  toggleQuestionBookmark: () => {},
  recordQuestionAnswer: () => {},
  addQuizHistory: () => {},
  addCustomTopic: () => {},
  addCustomQuestion: () => {},
  addCustomResource: () => {},
  resetProgress: () => {},
  refreshDataset: async () => {},
});

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>(OMU_COURSES);
  const [baseTopics, setBaseTopics] = useState<Topic[]>(OMU_TOPICS);
  const [baseQuestions, setBaseQuestions] = useState<Question[]>(OMU_QUESTIONS);
  const [baseResources, setBaseResources] = useState<ExternalResource[]>(
    INITIAL_EXTERNAL_RESOURCES
  );
  const [customTopics, setCustomTopics] = useState<Topic[]>([]);
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [customResources, setCustomResources] = useState<ExternalResource[]>(
    []
  );
  const [dataMode, setDataMode] = useState<"firestore" | "local">("local");
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "synced">(
    "local"
  );
  const [hydrated, setHydrated] = useState(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshDataset = useCallback(async () => {
    const dataset = await loadCurriculumDataset();
    setCourses(dataset.courses);
    setBaseTopics(dataset.topics);
    setBaseQuestions(dataset.questions);
    setBaseResources(dataset.resources);
    setDataMode(dataset.sourceMode);
  }, []);

  // Load initial localStorage state + Firestore dataset asynchronously to avoid cascading effect renders
  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(async () => {
      if (cancelled) return;
      try {
        const savedProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
        if (savedProgress) {
          setProgress({ ...DEFAULT_PROGRESS, ...JSON.parse(savedProgress) });
        }
        const savedTopics = window.localStorage.getItem(CUSTOM_TOPICS_KEY);
        if (savedTopics) {
          const parsed = JSON.parse(savedTopics);
          if (Array.isArray(parsed)) {
            setCustomTopics(
              parsed.map((item, idx) =>
                normalizeTopic(
                  typeof item?.id === "string" ? item.id : `local-topic-${idx}`,
                  (item || {}) as Record<string, unknown>
                )
              )
            );
          }
        }
        const savedQuestions = window.localStorage.getItem(CUSTOM_QUESTIONS_KEY);
        if (savedQuestions) {
          const parsed = JSON.parse(savedQuestions);
          if (Array.isArray(parsed)) {
            setCustomQuestions(
              parsed.map((item, idx) =>
                normalizeQuestion(
                  typeof item?.id === "string" ? item.id : `local-q-${idx}`,
                  (item || {}) as Record<string, unknown>
                )
              )
            );
          }
        }
        const savedResources = window.localStorage.getItem(CUSTOM_RESOURCES_KEY);
        if (savedResources) setCustomResources(JSON.parse(savedResources));
      } catch {
        // Ignore storage failures
      }
      if (!cancelled) {
        setHydrated(true);
        await refreshDataset();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [refreshDataset]);

  // Pull cloud progress when authenticated with Firebase
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user || user.isDemo) {
      return;
    }

    let cancelled = false;
    async function loadCloudProgress() {
      if (!db || !user) return;
      try {
        setSyncStatus("syncing");
        const ref = doc(db, "users", user.uid, "progress", "main");
        const snap = await getDoc(ref);
        if (!cancelled && snap.exists()) {
          const cloud = snap.data() as Partial<UserProgress>;
          setProgress((prev) => ({
            completedTopicIds: Array.from(
              new Set([
                ...prev.completedTopicIds,
                ...(cloud.completedTopicIds || []),
              ])
            ),
            bookmarkedTopicIds: Array.from(
              new Set([
                ...prev.bookmarkedTopicIds,
                ...(cloud.bookmarkedTopicIds || []),
              ])
            ),
            bookmarkedQuestionIds: Array.from(
              new Set([
                ...prev.bookmarkedQuestionIds,
                ...(cloud.bookmarkedQuestionIds || []),
              ])
            ),
            quizHistory:
              cloud.quizHistory && cloud.quizHistory.length > prev.quizHistory.length
                ? cloud.quizHistory
                : prev.quizHistory,
            solvedQuestionResults: {
              ...prev.solvedQuestionResults,
              ...(cloud.solvedQuestionResults || {}),
            },
          }));
        }
        if (!cancelled) setSyncStatus("synced");
      } catch {
        if (!cancelled) setSyncStatus("local");
      }
    }

    void loadCloudProgress();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Persist progress locally and sync full progress snapshot to Firestore debounced
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(progress)
      );
    } catch {
      // Ignore
    }

    if (isFirebaseConfigured && db && user && !user.isDemo) {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(async () => {
        if (!db || !user) return;
        setSyncStatus("syncing");
        try {
          await setDoc(doc(db, "users", user.uid, "progress", "main"), {
            ...progress,
            updatedAt: serverTimestamp(),
          });
          setSyncStatus("synced");
        } catch {
          setSyncStatus("local");
        }
      }, 700);
    }
  }, [progress, hydrated, user]);

  const toggleTopicCompleted = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      return {
        ...prev,
        completedTopicIds: exists
          ? prev.completedTopicIds.filter((id) => id !== topicId)
          : [...prev.completedTopicIds, topicId],
      };
    });
  };

  const toggleTopicBookmark = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedTopicIds.includes(topicId);
      return {
        ...prev,
        bookmarkedTopicIds: exists
          ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopicIds, topicId],
      };
    });
  };

  const toggleQuestionBookmark = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedQuestionIds.includes(questionId);
      return {
        ...prev,
        bookmarkedQuestionIds: exists
          ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedQuestionIds, questionId],
      };
    });
  };

  const recordQuestionAnswer = (
    questionId: string,
    selected: string,
    isCorrect: boolean
  ) => {
    setProgress((prev) => ({
      ...prev,
      solvedQuestionResults: {
        ...prev.solvedQuestionResults,
        [questionId]: {
          selected,
          isCorrect,
          answeredAt: new Date().toISOString(),
        },
      },
    }));
  };

  const addQuizHistory = (entry: QuizHistoryEntry) => {
    setProgress((prev) => ({
      ...prev,
      quizHistory: [entry, ...prev.quizHistory].slice(0, 30),
    }));
  };

  const addCustomTopic = (topic: Topic) => {
    setCustomTopics((prev) => {
      const next = [...prev, topic];
      try {
        window.localStorage.setItem(CUSTOM_TOPICS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const addCustomQuestion = (question: Question) => {
    setCustomQuestions((prev) => {
      const next = [...prev, question];
      try {
        window.localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const addCustomResource = (resource: ExternalResource) => {
    setCustomResources((prev) => {
      const next = [resource, ...prev];
      try {
        window.localStorage.setItem(CUSTOM_RESOURCES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const effectiveSyncStatus: "local" | "syncing" | "synced" =
    !isFirebaseConfigured || !db || !user || user.isDemo ? "local" : syncStatus;

  const topics = [...baseTopics, ...customTopics];
  const questions = [...baseQuestions, ...customQuestions];
  const resources = [...customResources, ...baseResources];

  return (
    <StudyContext.Provider
      value={{
        courses,
        topics,
        questions,
        resources,
        dataMode,
        progress,
        syncStatus: effectiveSyncStatus,
        toggleTopicCompleted,
        toggleTopicBookmark,
        toggleQuestionBookmark,
        recordQuestionAnswer,
        addQuizHistory,
        addCustomTopic,
        addCustomQuestion,
        addCustomResource,
        resetProgress,
        refreshDataset,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  return useContext(StudyContext);
}
