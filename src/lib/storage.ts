import { DEFAULT_PROFILE, SAMPLE_DEMO_MESSAGES } from './constants';
import type { ContactMessage, PortfolioProfileData, ProfileSectionKey } from '../types/portfolio';

const PROFILE_STORAGE_KEY = 'surya_portfolio_profile_v1';
const PROFILE_TIMESTAMPS_KEY = 'surya_portfolio_profile_timestamps_v1';
const MESSAGES_STORAGE_KEY = 'surya_demo_messages_v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeReadJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Could not save to browser storage: ${err.message}`
          : 'Could not save to browser storage (storage may be full or disabled).',
    };
  }
}

export function loadStoredProfile(): {
  profile: PortfolioProfileData;
  isCustomized: boolean;
  lastUpdated: Record<string, string>;
} {
  const saved = safeReadJson<Partial<PortfolioProfileData>>(PROFILE_STORAGE_KEY);
  const timestamps = safeReadJson<Record<string, string>>(PROFILE_TIMESTAMPS_KEY) ?? {};

  if (!saved || !isRecord(saved)) {
    return {
      profile: DEFAULT_PROFILE,
      isCustomized: false,
      lastUpdated: {},
    };
  }

  return {
    profile: {
      about: isRecord(saved.about)
        ? { ...DEFAULT_PROFILE.about, ...saved.about }
        : DEFAULT_PROFILE.about,
      education: Array.isArray(saved.education) ? saved.education : DEFAULT_PROFILE.education,
      certifications: Array.isArray(saved.certifications)
        ? saved.certifications
        : DEFAULT_PROFILE.certifications,
      experience: Array.isArray(saved.experience) ? saved.experience : DEFAULT_PROFILE.experience,
      resume: isRecord(saved.resume)
        ? { ...DEFAULT_PROFILE.resume, ...saved.resume }
        : DEFAULT_PROFILE.resume,
    },
    isCustomized: true,
    lastUpdated: isRecord(timestamps) ? timestamps : {},
  };
}

export function saveStoredProfileSection<K extends ProfileSectionKey>(
  section: K,
  content: PortfolioProfileData[K]
): { ok: boolean; updatedAt?: string; error?: string } {
  const current = loadStoredProfile();
  const nextProfile: PortfolioProfileData = {
    ...current.profile,
    [section]: content,
  };
  const writeProfile = safeWriteJson(PROFILE_STORAGE_KEY, nextProfile);
  if (!writeProfile.ok) return writeProfile;

  const updatedAt = new Date().toISOString();
  const nextTimestamps = {
    ...current.lastUpdated,
    [section]: updatedAt,
  };
  safeWriteJson(PROFILE_TIMESTAMPS_KEY, nextTimestamps);

  return { ok: true, updatedAt };
}

export function resetStoredProfileSection(
  section: ProfileSectionKey
): { ok: boolean; error?: string } {
  const current = loadStoredProfile();
  const nextProfile: PortfolioProfileData = {
    ...current.profile,
    [section]: DEFAULT_PROFILE[section],
  };
  const writeProfile = safeWriteJson(PROFILE_STORAGE_KEY, nextProfile);
  if (!writeProfile.ok) return writeProfile;

  const nextTimestamps = { ...current.lastUpdated };
  delete nextTimestamps[section];
  safeWriteJson(PROFILE_TIMESTAMPS_KEY, nextTimestamps);
  return { ok: true };
}

export function resetAllStoredProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    window.localStorage.removeItem(PROFILE_TIMESTAMPS_KEY);
  } catch {
    // ignore storage errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadDemoMessages(): ContactMessage[] {
  const saved = safeReadJson<ContactMessage[]>(MESSAGES_STORAGE_KEY);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(
      (item) =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.email === 'string' &&
        typeof item.message === 'string'
    )
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function addDemoMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): { ok: boolean; message?: ContactMessage; error?: string } {
  const newMsg: ContactMessage = {
    id: generateId(),
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  const next = [newMsg, ...loadDemoMessages()];
  const res = safeWriteJson(MESSAGES_STORAGE_KEY, next);
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, message: newMsg };
}

export function updateDemoMessageRead(
  id: string,
  isRead: boolean
): { ok: boolean; messages: ContactMessage[]; error?: string } {
  const messages = loadDemoMessages().map((m) =>
    m.id === id ? { ...m, is_read: isRead } : m
  );
  const res = safeWriteJson(MESSAGES_STORAGE_KEY, messages);
  return { ok: res.ok, messages, error: res.error };
}

export function deleteDemoMessage(
  id: string
): { ok: boolean; messages: ContactMessage[]; error?: string } {
  const messages = loadDemoMessages().filter((m) => m.id !== id);
  const res = safeWriteJson(MESSAGES_STORAGE_KEY, messages);
  return { ok: res.ok, messages, error: res.error };
}

export function clearAllDemoMessages(): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }
  try {
    window.localStorage.removeItem(MESSAGES_STORAGE_KEY);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to clear browser storage.',
    };
  }
}

export function loadSampleDemoMessages(): {
  ok: boolean;
  messages: ContactMessage[];
  error?: string;
} {
  const existing = loadDemoMessages();
  const existingIds = new Set(existing.map((m) => m.id));
  const additions = SAMPLE_DEMO_MESSAGES.filter((m) => !existingIds.has(m.id));
  const next = [...additions, ...existing].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const res = safeWriteJson(MESSAGES_STORAGE_KEY, next);
  return { ok: res.ok, messages: next, error: res.error };
}

export const STORAGE_KEYS = {
  profile: PROFILE_STORAGE_KEY,
  messages: MESSAGES_STORAGE_KEY,
  theme: 'surya-theme',
} as const;

