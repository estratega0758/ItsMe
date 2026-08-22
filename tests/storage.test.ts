import { describe, expect, it } from "vitest";
import { parseDraft } from "../src/lib/storage";

describe("draft storage parsing", () => {
  it("normalizes a valid stored draft", () => {
    expect(
      parseDraft({
        version: 1,
        name: "민지",
        mbti: "infp",
        answers: { one: "answer", many: ["a", "b"], bad: 42 },
        skipped: ["later", 3],
        theme: "dark",
        updatedAt: "2026-08-09T00:00:00.000Z",
      }),
    ).toEqual({
      version: 1,
      name: "민지",
      mbti: "INFP",
      answers: { one: "answer", many: ["a", "b"] },
      skipped: ["later"],
      theme: "dark",
      updatedAt: "2026-08-09T00:00:00.000Z",
    });
  });

  it("does not trust an unsupported draft version", () => {
    expect(parseDraft({ version: 99, answers: {} })).toBeNull();
    expect(parseDraft(null)).toBeNull();
  });
});
