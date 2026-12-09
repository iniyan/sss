/**
 * Draft autosave in localStorage. Text, chips and details only: audio stays in
 * memory (PRD §6). Cleared after a successful submit.
 */
import type { AgeRange, ScamType } from "./i18n";

export type StoryMode = "write" | "record" | "upload";

export interface Draft {
  v: 1;
  mode: StoryMode;
  text: string;
  anonymous: boolean;
  name: string;
  mobile: string;
  place: string;
  ageRange: AgeRange | "";
  scamType: ScamType | "";
  consentContact: boolean;
  consentPromo: boolean;
  savedAt: number;
}

export const DRAFT_KEY = "sss-draft-v1";
/** Drafts older than this are dropped instead of restored. */
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function emptyDraft(): Draft {
  return {
    v: 1,
    mode: "record",
    text: "",
    anonymous: true,
    name: "",
    mobile: "",
    place: "",
    ageRange: "",
    scamType: "",
    consentContact: false,
    consentPromo: false,
    savedAt: 0,
  };
}

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<Draft>;
    if (d.v !== 1 || !d.savedAt || Date.now() - d.savedAt > MAX_AGE_MS) return null;
    return { ...emptyDraft(), ...d } as Draft;
  } catch {
    return null;
  }
}

/** True when the draft holds anything worth restoring. */
export function draftHasContent(d: Draft): boolean {
  return Boolean(d.text.trim() || d.name || d.mobile || d.place || d.ageRange || d.scamType);
}

export function saveDraft(d: Draft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, savedAt: Date.now() }));
  } catch {
    // Storage full or blocked (private mode): the form still works, just without autosave.
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

/** Returns a debounced saver plus a flush for page hide. */
export function createDraftSaver(delay = 500) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: Draft | null = null;
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (pending) saveDraft(pending);
    pending = null;
  };
  const save = (d: Draft) => {
    pending = d;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, delay);
  };
  const cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    pending = null;
  };
  return { save, flush, cancel };
}
