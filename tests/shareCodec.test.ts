import { describe, expect, it } from "vitest";
import type { SharePayload } from "../src/types";
import {
  buildShareUrl,
  decodeSharePayload,
  encodeSharePayload,
  ShareDataError,
} from "../src/lib/shareCodec";

const payload: SharePayload = {
  version: 1,
  relationshipId: "dating",
  name: "지우",
  answers: {
    single: "차분하고 느긋한 편",
    multi: ["여행", "영화"],
    long: "공유 URL 안에서도 한글과 긴 문장이 안전하게 왕복되어야 합니다.",
  },
  skipped: ["optional"],
  theme: "editorial",
};

describe("share codec", () => {
  it("round-trips a Korean payload with long answers", () => {
    const encoded = encodeSharePayload(payload);
    expect(encoded.length).toBeGreaterThan(0);
    expect(decodeSharePayload(encoded)).toEqual(payload);
  });

  it("builds a query-only share URL", () => {
    const url = buildShareUrl(payload, "https://example.com/preview?old=1#section");
    const parsed = new URL(url);

    expect(parsed.origin).toBe("https://example.com");
    expect(parsed.pathname).toBe("/preview");
    expect(parsed.hash).toBe("");
    expect(parsed.searchParams.has("old")).toBe(false);
    expect(decodeSharePayload(parsed.searchParams.get("data") ?? "")).toEqual(payload);
  });

  it("rejects malformed or unsupported data", () => {
    expect(() => decodeSharePayload("not-a-valid-payload")).toThrow(ShareDataError);
    expect(() => decodeSharePayload(encodeSharePayload({ ...payload, version: 2 } as SharePayload))).toThrow(
      ShareDataError,
    );
  });
});
