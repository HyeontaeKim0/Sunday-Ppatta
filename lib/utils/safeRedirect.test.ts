import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safeRedirect";

describe("safeNextPath", () => {
  it("사이트 안의 경로는 쿼리까지 그대로 쓴다", () => {
    expect(safeNextPath("/board/abc?x=1")).toBe("/board/abc?x=1");
  });

  it("값이 없으면 기본 주소(/home)로 보낸다", () => {
    expect(safeNextPath(undefined)).toBe("/home");
    expect(safeNextPath("")).toBe("/home");
  });

  it("다른 사이트로 가는 주소는 거부한다", () => {
    expect(safeNextPath("https://evil.com")).toBe("/home");
    expect(safeNextPath("//evil.com")).toBe("/home");
    expect(safeNextPath("/\\evil.com")).toBe("/home");
    expect(safeNextPath("evil.com")).toBe("/home");
  });
});
