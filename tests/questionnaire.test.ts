import { describe, expect, it } from "vitest";
import type { Answers, Question, QuestionBank } from "../src/types";
import {
  clampText,
  createSharePayload,
  getProgress,
  getVisibleSections,
  isAnswerComplete,
  isQuestionComplete,
} from "../src/lib/questionnaire";

const questions: Question[] = [
  {
    id: "single",
    sectionId: "one",
    order: 1,
    type: "single_choice",
    question: "하나",
    options: ["A", "B"],
  },
  {
    id: "multi",
    sectionId: "one",
    order: 2,
    type: "multi_choice",
    question: "여러 개",
    options: ["A", "B", "C"],
  },
  {
    id: "short",
    sectionId: "two",
    order: 1,
    type: "short_text",
    question: "짧게",
    maxLength: 300,
  },
  {
    id: "long",
    sectionId: "two",
    order: 2,
    type: "long_text",
    question: "길게",
    maxLength: 500,
  },
];

const questionBank: QuestionBank = {
  version: "test-v1",
  relationshipId: "dating",
  relationshipLabel: "소개팅 · 썸",
  sections: [
    { id: "one", order: 1, title: "첫 번째" },
    { id: "two", order: 2, title: "두 번째" },
  ],
  questions,
};

describe("questionnaire helpers", () => {
  it("calculates progress from answers and skipped questions", () => {
    const answers: Answers = { single: "A", multi: ["A", "C"] };

    expect(getProgress(questions, answers, ["short"])).toEqual({
      completed: 3,
      total: 4,
      percent: 75,
      remaining: 1,
    });
  });

  it("treats empty values as incomplete while preserving skipped state", () => {
    expect(isAnswerComplete(questions[0], "")).toBe(false);
    expect(isAnswerComplete(questions[1], [])).toBe(false);
    expect(isQuestionComplete(questions[3], {}, ["long"])).toBe(true);
  });

  it("clamps text by Unicode characters", () => {
    expect(clampText("가나다라마바사", 5)).toBe("가나다라마");
    expect(clampText("123456", 5)).toBe("12345");
  });

  it("hides skipped questions and empty sections from a result", () => {
    const visible = getVisibleSections(
      questionBank,
      { single: "A", short: "소개" },
      ["short"],
    );

    expect(visible).toHaveLength(1);
    expect(visible[0].section.id).toBe("one");
    expect(visible[0].questions.map((question) => question.id)).toEqual([
      "single",
    ]);
  });

  it("removes incomplete and unknown answers from a share payload", () => {
    const payload = createSharePayload(
      {
        version: 1,
        name: "",
        answers: { single: "A", long: "", unknown: "leak" },
        skipped: ["short", "unknown"],
        theme: "minimal",
        updatedAt: new Date().toISOString(),
      },
      questionBank,
    );

    expect(payload.name).toBe("나");
    expect(payload.answers).toEqual({ single: "A" });
    expect(payload.skipped).toEqual(["short"]);
  });
});
