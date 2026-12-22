import { describe, expect, it } from "vitest";
import { gamesBehind, parseYear, winRate } from "@/lib/standings/standings";

const row = (wins: number, losses: number, draws = 0) => ({
  team: "kt" as const,
  games: wins + losses + draws,
  wins,
  losses,
  draws,
});

describe("순위표 계산", () => {
  it("승률은 무승부를 빼고 계산한다", () => {
    expect(winRate(row(90, 49, 5))).toBeCloseTo(0.647, 3);
  });

  it("경기가 없으면 승률은 0이다", () => {
    expect(winRate(row(0, 0))).toBe(0);
  });

  it("게임차는 1위와의 승·패 차이의 절반이다", () => {
    expect(gamesBehind(row(90, 49), row(83, 58))).toBe(8);
    expect(gamesBehind(row(90, 49), row(90, 49))).toBe(0);
  });

  it("연도 값이 이상하면 첫 연도를 쓴다", () => {
    expect(parseYear("2027")).toBe(2027);
    expect(parseYear("1999")).toBe(2026);
    expect(parseYear(undefined)).toBe(2026);
  });
});
