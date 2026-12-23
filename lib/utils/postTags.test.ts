import { describe, expect, it } from "vitest";
import { addTag, normalizeTag } from "./postTags";

describe("postTags", () => {
  it("앞의 #과 공백을 뗀다", () => {
    expect(normalizeTag("  #잠실 ")).toBe("잠실");
  });

  it("새 태그를 뒤에 붙인다", () => {
    expect(addTag(["a"], "#b")).toEqual(["a", "b"]);
  });

  it("빈 값과 중복은 무시한다", () => {
    const tags = ["a"];
    expect(addTag(tags, "  ")).toBe(tags);
    expect(addTag(tags, "#a")).toBe(tags);
  });

  it("5개가 차면 더 붙이지 않는다", () => {
    const tags = ["1", "2", "3", "4", "5"];
    expect(addTag(tags, "6")).toBe(tags);
  });
});
