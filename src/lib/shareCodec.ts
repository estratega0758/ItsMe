import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";
import type { Answers, SharePayload } from "../types";
import { isThemeId, normalizeMbti } from "./questionnaire";

export class ShareDataError extends Error {
  constructor(message = "공유 데이터를 읽을 수 없습니다.") {
    super(message);
    this.name = "ShareDataError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeAnswers(value: unknown): Answers {
  if (!isRecord(value)) {
    throw new ShareDataError();
  }

  const answers: Answers = {};
  for (const [key, answer] of Object.entries(value)) {
    if (typeof answer === "string") {
      answers[key] = answer;
      continue;
    }

    if (
      Array.isArray(answer) &&
      answer.every((item) => typeof item === "string")
    ) {
      answers[key] = answer;
      continue;
    }

    throw new ShareDataError();
  }

  return answers;
}

export function encodeSharePayload(payload: SharePayload): string {
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeSharePayload(encoded: string): SharePayload {
  if (!encoded) {
    throw new ShareDataError();
  }

  let decoded: string | null;
  try {
    decoded = decompressFromEncodedURIComponent(encoded);
  } catch {
    throw new ShareDataError();
  }

  if (!decoded) {
    throw new ShareDataError();
  }

  let value: unknown;
  try {
    value = JSON.parse(decoded);
  } catch {
    throw new ShareDataError();
  }

  if (
    !isRecord(value) ||
    value.version !== 1 ||
    typeof value.relationshipId !== "string" ||
    typeof value.name !== "string" ||
    !isThemeId(value.theme) ||
    !Array.isArray(value.skipped) ||
    !value.skipped.every((item) => typeof item === "string") ||
    (value.mbti !== undefined && typeof value.mbti !== "string")
  ) {
    throw new ShareDataError();
  }

  const normalizedMbti = normalizeMbti(value.mbti);

  return {
    version: 1,
    relationshipId: value.relationshipId,
    name: value.name,
    ...(value.mbti !== undefined ? { mbti: normalizedMbti } : {}),
    answers: normalizeAnswers(value.answers),
    skipped: [...new Set(value.skipped)],
    theme: value.theme,
  };
}

export function buildShareUrl(
  payload: SharePayload,
  currentUrl?: string,
): string {
  const url = new URL(
    currentUrl ??
      (typeof window === "undefined" ? "http://localhost/" : window.location.href),
  );
  url.search = "";
  url.hash = "";
  url.searchParams.set("data", encodeSharePayload(payload));
  return url.toString();
}

export function readSharePayloadFromLocation(
  locationLike?: Pick<Location, "search">,
): SharePayload | null {
  const search =
    locationLike?.search ??
    (typeof window === "undefined" ? "" : window.location.search);
  const encoded = new URLSearchParams(search).get("data");
  return encoded ? decodeSharePayload(encoded) : null;
}
