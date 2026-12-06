export type ResourceProvider =
  | "google-drive"
  | "onedrive"
  | "github"
  | "notion"
  | "web"
  | "pdf-studio";

export const RESOURCE_PROVIDER_META: Record<
  ResourceProvider,
  { label: string; buttonSuffix: string; badgeClass: string }
> = {
  "google-drive": {
    label: "Google Drive",
    buttonSuffix: "Google Drive",
    badgeClass:
      "border-emerald-200/90 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  onedrive: {
    label: "OneDrive",
    buttonSuffix: "OneDrive",
    badgeClass:
      "border-sky-200/90 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
  },
  github: {
    label: "GitHub",
    buttonSuffix: "GitHub",
    badgeClass:
      "border-stone-300 bg-stone-100 text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200",
  },
  notion: {
    label: "Notion",
    buttonSuffix: "Notion",
    badgeClass:
      "border-stone-200/90 bg-[#FAF6F0] text-stone-800 dark:border-stone-700 dark:bg-[#1C1917] dark:text-stone-200",
  },
  "pdf-studio": {
    label: "PDF Stüdyo",
    buttonSuffix: "PDF Stüdyo",
    badgeClass:
      "border-rose-200/90 bg-rose-50 text-[#9F1239] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
  },
  web: {
    label: "Harici Bağlantı",
    buttonSuffix: "Drive / GitHub",
    badgeClass:
      "border-stone-200/90 bg-stone-50 text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300",
  },
};

export function detectResourceProvider(rawUrl: string): ResourceProvider {
  const trimmed = rawUrl.trim();
  if (trimmed === "#pdf-studio") return "pdf-studio";

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host === "drive.google.com" || host === "docs.google.com") {
      return "google-drive";
    }
    if (
      host === "1drv.ms" ||
      host === "onedrive.live.com" ||
      host.endsWith(".sharepoint.com")
    ) {
      return "onedrive";
    }
    if (
      host === "github.com" ||
      host === "gist.github.com" ||
      host === "raw.githubusercontent.com"
    ) {
      return "github";
    }
    if (host === "notion.so" || host.endsWith(".notion.site")) {
      return "notion";
    }
    return "web";
  } catch {
    return "web";
  }
}

export type ValidateSafeHttpsUrlResult =
  | {
      valid: true;
      normalizedUrl: string;
      provider: ResourceProvider;
      providerLabel: string;
    }
  | {
      valid: false;
      error: string;
    };

export function validateSafeHttpsUrl(
  rawUrl: string
): ValidateSafeHttpsUrlResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "Lütfen geçerli bir https:// bağlantısı girin." };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return {
      valid: false,
      error:
        "Güvenlik nedeniyle javascript:, data: veya vbscript: protokollerine izin verilmez.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error:
        "Geçersiz URL biçimi. Örnek: https://drive.google.com/... veya https://github.com/...",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      error:
        "Güvenlik nedeniyle yalnızca geçerli https:// bağlantıları (Google Drive, OneDrive, GitHub, Notion vb.) kabul edilir.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "Güvenlik nedeniyle kullanıcı adı veya şifre içeren URL'lere izin verilmez.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    !host.includes(".") ||
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host.startsWith("[")
  ) {
    return {
      valid: false,
      error: "Geçerli ve herkese açık bir alan adı içeren https:// bağlantısı girin.",
    };
  }

  const normalizedUrl = parsed.toString();
  const provider = detectResourceProvider(normalizedUrl);
  return {
    valid: true,
    normalizedUrl,
    provider,
    providerLabel: RESOURCE_PROVIDER_META[provider].label,
  };
}

export function isSafeHttpsUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false;
  return validateSafeHttpsUrl(rawUrl).valid;
}
