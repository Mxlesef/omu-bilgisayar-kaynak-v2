import type { UserModerationRecord, UserRole } from "@/types/community";

export const ALLOWED_OMU_DOMAINS = ["stu.omu.edu.tr", "omu.edu.tr"] as const;

export const OMU_DOMAIN_ERROR_MESSAGE =
  "Yalnızca @stu.omu.edu.tr veya @omu.edu.tr uzantılı OMÜ e-posta adresleri ile giriş/kayıt yapılabilir.";

export const UNVERIFIED_EMAIL_MESSAGE =
  "Devam etmek için OMÜ e-posta adresinize gönderilen bağlantıyı doğrulayın.";

export const BANNED_USER_MESSAGE =
  "Hesabınız topluluk kuralları ihlali nedeniyle yönetici tarafından kısıtlanmıştır. İçerik paylaşamazsınız.";

export function normalizeEmail(email: string): string {
  return email.trim().toLocaleLowerCase("en-US");
}

export function isValidOmuEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.lastIndexOf("@");
  if (atIndex <= 0) return false;
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  if (!local || /\s/.test(local)) return false;
  return (
    domain === "stu.omu.edu.tr" || domain === "omu.edu.tr"
  );
}

const LOCAL_MODERATION_STORAGE = "omu-cs-user-moderation-v1";

const DEFAULT_MODERATION_RECORDS: Record<string, UserModerationRecord> = {
  "seed-student-1": {
    uid: "seed-student-1",
    email: "23060101@stu.omu.edu.tr",
    displayName: "Ahmet Yılmaz",
    role: "student",
    warningCount: 0,
    isBanned: false,
    createdAt: "2026-10-14T10:00:00.000Z",
  },
  "seed-student-2": {
    uid: "seed-student-2",
    email: "22060214@stu.omu.edu.tr",
    displayName: "Zeynep Demir",
    role: "student",
    warningCount: 0,
    isBanned: false,
    createdAt: "2026-10-20T14:30:00.000Z",
  },
  "seed-student-3": {
    uid: "seed-student-3",
    email: "24060309@stu.omu.edu.tr",
    displayName: "Kerem Kaya",
    role: "student",
    warningCount: 0,
    isBanned: false,
    createdAt: "2026-11-02T09:15:00.000Z",
  },
  "demo-omu-student": {
    uid: "demo-omu-student",
    email: "ogrenci@stu.omu.edu.tr",
    displayName: "OMÜ Bilgisayar Öğrencisi",
    role: "student",
    warningCount: 0,
    isBanned: false,
    createdAt: "2026-11-10T08:00:00.000Z",
  },
  "demo-omu-admin": {
    uid: "demo-omu-admin",
    email: "admin@omu.edu.tr",
    displayName: "OMÜ Moderatör",
    role: "admin",
    warningCount: 0,
    isBanned: false,
    createdAt: "2026-10-01T08:00:00.000Z",
  },
};

export function loadLocalUserModerationMap(): Record<
  string,
  UserModerationRecord
> {
  if (typeof window === "undefined") return { ...DEFAULT_MODERATION_RECORDS };
  try {
    const raw = window.localStorage.getItem(LOCAL_MODERATION_STORAGE);
    if (!raw) {
      window.localStorage.setItem(
        LOCAL_MODERATION_STORAGE,
        JSON.stringify(DEFAULT_MODERATION_RECORDS)
      );
      return { ...DEFAULT_MODERATION_RECORDS };
    }
    const parsed = JSON.parse(raw) as Record<string, UserModerationRecord>;
    return { ...DEFAULT_MODERATION_RECORDS, ...parsed };
  } catch {
    return { ...DEFAULT_MODERATION_RECORDS };
  }
}

export function saveLocalUserModerationMap(
  map: Record<string, UserModerationRecord>
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_MODERATION_STORAGE, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function ensureLocalUserRecord(params: {
  uid: string;
  email: string;
  displayName: string;
  role?: UserRole;
}): UserModerationRecord {
  const map = loadLocalUserModerationMap();
  const existing = map[params.uid];
  if (existing) {
    return existing;
  }
  const created: UserModerationRecord = {
    uid: params.uid,
    email: normalizeEmail(params.email),
    displayName: params.displayName,
    role: params.role ?? "student",
    warningCount: 0,
    isBanned: false,
    createdAt: new Date().toISOString(),
  };
  map[params.uid] = created;
  saveLocalUserModerationMap(map);
  return created;
}

export function getLocalUserModeration(
  uid: string
): UserModerationRecord | null {
  const map = loadLocalUserModerationMap();
  return map[uid] ?? null;
}

export function updateLocalUserModeration(
  uid: string,
  updater: (current: UserModerationRecord) => UserModerationRecord
): Record<string, UserModerationRecord> {
  const map = loadLocalUserModerationMap();
  const base: UserModerationRecord = map[uid] ?? {
    uid,
    email: "bilinmeyen@stu.omu.edu.tr",
    displayName: "OMÜ Kullanıcısı",
    role: "student",
    warningCount: 0,
    isBanned: false,
    createdAt: new Date().toISOString(),
  };
  map[uid] = updater(base);
  saveLocalUserModerationMap(map);
  return map;
}
