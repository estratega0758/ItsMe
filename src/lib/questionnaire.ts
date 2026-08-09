import type {
  AnswerValue,
  Answers,
  Draft,
  Progress,
  Question,
  QuestionBank,
  SharePayload,
  ThemeId,
  VisibleSection,
} from "../types";

export const DEFAULT_THEME: ThemeId = "minimal";

const THEME_IDS: ThemeId[] = ["minimal", "editorial", "casual", "dark"];

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEME_IDS.includes(value as ThemeId);
}

export function orderedQuestions(questionBank: QuestionBank): Question[] {
  return [...questionBank.questions].sort((a, b) => a.order - b.order);
}

export function clampText(value: string, maxLength?: number): string {
  if (!maxLength) {
    return value;
  }

  return Array.from(value).slice(0, maxLength).join("");
}

export function normalizeAnswer(
  question: Question,
  value: unknown,
): AnswerValue | undefined {
  if (question.type === "single_choice") {
    if (
      typeof value === "string" &&
      question.options?.includes(value)
    ) {
      return value;
    }
    return undefined;
  }

  if (question.type === "multi_choice") {
    if (!Array.isArray(value) || !question.options) {
      return undefined;
    }

    const validValues = value.filter(
      (item): item is string =>
        typeof item === "string" && question.options?.includes(item) === true,
    );
    return [...new Set(validValues)];
  }

  if (typeof value !== "string") {
    return undefined;
  }

  return clampText(value, question.maxLength);
}

export function isAnswerComplete(
  question: Question,
  value: unknown,
): boolean {
  const normalized = normalizeAnswer(question, value);

  if (Array.isArray(normalized)) {
    return normalized.length > 0;
  }

  return typeof normalized === "string" && normalized.trim().length > 0;
}

export function isQuestionComplete(
  question: Question,
  answers: Answers,
  skipped: Iterable<string>,
): boolean {
  const skippedIds = skipped instanceof Set ? skipped : new Set(skipped);
  return skippedIds.has(question.id) || isAnswerComplete(question, answers[question.id]);
}

export function getProgress(
  questions: Question[],
  answers: Answers,
  skipped: Iterable<string>,
): Progress {
  const total = questions.length;
  const completed = questions.filter((question) =>
    isQuestionComplete(question, answers, skipped),
  ).length;
  const percent = total === 0 ? 100 : Math.round((completed / total) * 100);

  return {
    completed,
    total,
    percent,
    remaining: Math.max(total - completed, 0),
  };
}

export function formatAnswer(question: Question, value: unknown): string {
  const normalized = normalizeAnswer(question, value);
  return Array.isArray(normalized) ? normalized.join(", ") : normalized ?? "";
}

export function getVisibleSections(
  questionBank: QuestionBank,
  answers: Answers,
  skipped: Iterable<string>,
): VisibleSection[] {
  const skippedIds = skipped instanceof Set ? skipped : new Set(skipped);

  return [...questionBank.sections]
    .sort((a, b) => a.order - b.order)
    .map((section) => ({
      section,
      questions: orderedQuestions(questionBank).filter(
        (question) =>
          question.sectionId === section.id &&
          !skippedIds.has(question.id) &&
          isAnswerComplete(question, answers[question.id]),
      ),
    }))
    .filter(({ questions }) => questions.length > 0);
}

export function getDisplayName(name: string): string {
  return name.trim() || "나";
}

export function createEmptyDraft(): Draft {
  return {
    version: 1,
    name: "",
    answers: {},
    skipped: [],
    theme: DEFAULT_THEME,
    updatedAt: new Date().toISOString(),
  };
}

export function createSharePayload(
  draft: Draft,
  questionBank: QuestionBank,
): SharePayload {
  const questionsById = new Map(
    questionBank.questions.map((question) => [question.id, question]),
  );
  const answers: Answers = {};

  for (const [questionId, value] of Object.entries(draft.answers)) {
    const question = questionsById.get(questionId);
    const normalized = question ? normalizeAnswer(question, value) : undefined;
    if (
      question &&
      normalized !== undefined &&
      isAnswerComplete(question, normalized)
    ) {
      answers[questionId] = normalized;
    }
  }

  const knownIds = new Set(questionBank.questions.map((question) => question.id));

  return {
    version: 1,
    relationshipId: questionBank.relationshipId,
    name: getDisplayName(draft.name),
    answers,
    skipped: [...new Set(draft.skipped)].filter((id) => knownIds.has(id)),
    theme: isThemeId(draft.theme) ? draft.theme : DEFAULT_THEME,
  };
}

export function normalizeSharePayload(
  payload: SharePayload,
  questionBank: QuestionBank,
): SharePayload {
  const draft: Draft = {
    version: 1,
    name: payload.name,
    answers: payload.answers,
    skipped: payload.skipped,
    theme: payload.theme,
    updatedAt: new Date().toISOString(),
  };

  return createSharePayload(draft, questionBank);
}
