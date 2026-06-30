export type AppSettings = {
  baseUrl: string;
  apiKey: string;
};

const STORAGE_SETTINGS = "nyx.settings";

const EMPTY: AppSettings = { baseUrl: "", apiKey: "" };

export function loadSettings(): AppSettings {
  try {
    const saved = localStorage.getItem(STORAGE_SETTINGS);
    if (!saved) return { ...EMPTY };
    const parsed = JSON.parse(saved) as Partial<AppSettings>;
    return {
      baseUrl: typeof parsed.baseUrl === "string" ? parsed.baseUrl : "",
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : ""
    };
  } catch {
    return { ...EMPTY };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
}

/** Strip a trailing slash so we can safely concatenate with an absolute path. */
function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, "");
}

/**
 * Resolve an API path against the configured base URL. When no base URL is set
 * (the default), the bare relative path is returned unchanged so requests stay
 * same-origin and the Vite dev proxy keeps working.
 */
export function apiUrl(path: string): string {
  const base = normalizeBaseUrl(loadSettings().baseUrl);
  if (!base) return path;
  return base + (path.startsWith("/") ? path : `/${path}`);
}

/** Bearer auth header when an API key is configured; empty otherwise. */
export function authHeaders(): Record<string, string> {
  const key = loadSettings().apiKey.trim();
  return key ? { Authorization: `Bearer ${key}` } : {};
}
