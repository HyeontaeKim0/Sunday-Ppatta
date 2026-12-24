import { describe, expect, it } from "vitest";
import { buildMonthWeeks } from "./calendar";
import type { Game } from "./games";

const game = (date: string, home: Game["home"], away: Game["away"]): Game => ({
  id: `${date}-${home}`,
  date,
  time: null,
  home,
  away,
  homeScore: null,
  awayScore: null,
});

describe("buildMonthWeeks", () => {
  it("월요일에 시작하고 달 밖의 칸은 비운다", () => {
    // 2027-03-01은 월요일
    const weeks = buildMonthWeeks(2027, 3, [], "kia");
    expect(weeks).toHaveLength(5);
    expect(weeks[0].days[0]).toBe("2027-03-01");
    expect(weeks[4].days).toEqual([
      "2027-03-29",
      "2027-03-30",
      "2027-03-31",
      null,
      null,
      null,
      null,
    ]);
  });

  it("같은 상대와의 이어진 경기를 한 시리즈로 묶는다", () => {
    const weeks = buildMonthWeeks(
      2027,
      3,
      [
        game("2027-03-23", "kia", "nc"),
        game("2027-03-24", "kia", "nc"),
        game("2027-03-26", "doosan", "kia"),
        game("2027-03-27", "doosan", "kia"),
      ],
      "kia",
    );
    expect(weeks[3].series).toEqual([
      { start: 1, length: 2, opponent: "nc", isHome: true },
      { start: 4, length: 2, opponent: "doosan", isHome: false },
    ]);
  });
});
