import { describe, expect, it } from "vitest";
import { encodeRanking, parseRanking } from "@/lib/predict/ranking";
import { TEAMS } from "@/lib/utils/teams";

describe("순위 예언 주소", () => {
  it("순위를 담았다가 그대로 꺼낸다", () => {
    const codes = TEAMS.map((t) => t.code).reverse();

    expect(parseRanking(encodeRanking(codes))!.map((t) => t.code)).toEqual(
      codes,
    );
  });

  it("길이가 다르거나 겹치거나 숫자가 아니면 거부한다", () => {
    expect(parseRanking("012345678")).toBeNull();
    expect(parseRanking("0123456788")).toBeNull();
    expect(parseRanking("012345678a")).toBeNull();
  });
});
