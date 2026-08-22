import type { Answers, Draft, ThemeId } from "../types";
import { isThemeId, normalizeMbti } from "./questionnaire";

export const DRAFT_STORAGE_KEY = "itsme:draft:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function normalizeAnswers(value: unknown): Answers {
  if (!isRecord(value)) {
    return {};
  }

  const answers: Answers = {};
  for (const [key, answer] of Object.entries(value)) {
    if (typeof answer === "string") {
      answers[key] = answer;
    } else if (
      Array.isArray(answer) &&
      answer.every((item) => typeof item === "string")
    ) {
      answers[key] = answer;
    }
  }

  return answers;
}

export function parseDraft(value: unknown): Draft | null {
  if (!isRecord(value) || value.version !== 1) {
    return null;
  }

  const theme: ThemeId = isThemeId(value.theme) ? value.theme : "minimal";

  return {
    version: 1,
    name: typeof value.name === "string" ? value.name : "",
    mbti: normalizeMbti(value.mbti),
    answers: normalizeAnswers(value.answers),
    skipped: Array.isArray(value.skipped)
      ? value.skipped.filter((item): item is string => typeof item === "string")
      : [],
    theme,
    updatedAt:
      typeof value.updatedAt === "string"
        ? value.updatedAt
        : new Date().toISOString(),
  };
}

export function loadDraft(): Draft | null {
  const storage = getStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(DRAFT_STORAGE_KEY);
    return raw ? parseDraft(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft): boolean {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }),
    );
    return true;
  } catch {
    return false;
  }
}
