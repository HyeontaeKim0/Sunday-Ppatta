import { describe, expect, it } from "vitest";
import { notBlockedBy } from "./blockFilter";

describe("notBlockedBy", () => {
  it("보는 사람이 차단한 사용자를 뺀다", () => {
    expect(notBlockedBy("me")).toEqual({
      blockedBy: { none: { blockerId: "me" } },
    });
  });

  it("비로그인이면 아무것도 빼지 않는다", () => {
    expect(notBlockedBy(undefined)).toBeUndefined();
  });
});
