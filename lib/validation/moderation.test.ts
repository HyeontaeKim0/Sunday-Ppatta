import { describe, expect, it } from "vitest";
import { parseReport, parseTarget } from "./moderation";

describe("parseTarget", () => {
  it("글이나 댓글 중 정확히 하나만 받는다", () => {
    expect(parseTarget({ postId: "p1" })).toEqual({ ok: true, value: { postId: "p1" } });
    expect(parseTarget({ commentId: "c1" })).toEqual({ ok: true, value: { commentId: "c1" } });
    expect(parseTarget({ postId: "p1", commentId: "c1" }).ok).toBe(false);
    expect(parseTarget({}).ok).toBe(false);
    expect(parseTarget(null).ok).toBe(false);
  });

  it("문자열이 아니거나 너무 긴 id는 거부한다", () => {
    expect(parseTarget({ postId: 5 }).ok).toBe(false);
    expect(parseTarget({ postId: "x".repeat(65) }).ok).toBe(false);
  });
});

describe("parseReport", () => {
  it("사유가 올바르면 통과하고 설명의 앞뒤 공백을 지운다", () => {
    const result = parseReport({ postId: "p1", reason: "spam", detail: "  광고예요 " });

    expect(result).toEqual({
      ok: true,
      value: { target: { postId: "p1" }, reason: "spam", detail: "광고예요" },
    });
  });

  it("설명이 비어 있으면 null이다", () => {
    const result = parseReport({ commentId: "c1", reason: "abuse", detail: "   " });

    expect(result.ok && result.value.detail).toBeNull();
  });

  it("없는 사유와 300자를 넘는 설명은 거부한다", () => {
    expect(parseReport({ postId: "p1", reason: "nope" }).ok).toBe(false);
    expect(parseReport({ postId: "p1" }).ok).toBe(false);
    expect(
      parseReport({ postId: "p1", reason: "other", detail: "가".repeat(301) }).ok,
    ).toBe(false);
  });
});
