import { describe, expect, it } from "vitest";
import { parseGames, type ApiGame } from "@/lib/games/apiSports";
import type { Game } from "@/lib/games/games";
import { mergeResults } from "@/lib/games/merge";

const apiGame = (over: Partial<ApiGame> = {}): ApiGame => ({
  id: 1,
  date: "2027-03-20T05:00:00+00:00",
  league: { id: 5 },
  status: { short: "FT" },
  teams: { home: { name: "LG Twins" }, away: { name: "Hanwha Eagles" } },
  scores: { home: { total: 3 }, away: { total: 1 } },
  ...over,
});

const game: Game = {
  id: "2027-03-20--lg",
  date: "2027-03-20",
  time: null,
  home: "lg",
  away: "hanwha",
  homeScore: null,
  awayScore: null,
};

describe("parseGames", () => {
  it("끝난 KBO 경기를 KST 시각과 팀 코드로 바꾼다", () => {
    expect(parseGames([apiGame()])).toEqual([
      {
        externalId: 1,
        date: "2027-03-20",
        time: "14:00",
        home: "lg",
        away: "hanwha",
        homeScore: 3,
        awayScore: 1,
        status: "FT",
      },
    ]);
  });

  it("다른 리그, 진행 중, 모르는 팀은 버린다", () => {
    expect(
      parseGames([
        apiGame({ league: { id: 1 } }),
        apiGame({ status: { short: "IN5" } }),
        apiGame({
          teams: { home: { name: "Dream" }, away: { name: "Nanum" } },
        }),
      ]),
    ).toEqual([]);
  });
});

describe("mergeResults", () => {
  it("일정에 점수와 시각을 채운다", () => {
    const [merged] = mergeResults([game], parseGames([apiGame()]));
    expect(merged).toMatchObject({ homeScore: 3, awayScore: 1, time: "14:00" });
  });

  it("취소 경기는 점수 없이 표시한다", () => {
    const [merged] = mergeResults(
      [game],
      parseGames([apiGame({ status: { short: "POST" } })]),
    );
    expect(merged).toMatchObject({ canceled: true, homeScore: null });
  });

  it("더블헤더의 두 번째 경기와 일정에 없는 경기를 더한다", () => {
    const merged = mergeResults(
      [game],
      parseGames([
        apiGame({ id: 2, date: "2027-03-20T08:00:00+00:00" }),
        apiGame(),
      ]),
    );
    expect(merged.map((g) => g.time)).toEqual(["14:00", "17:00"]);
  });

  it("개막 전 시범경기는 넣지 않는다", () => {
    const results = parseGames([
      apiGame({ date: "2027-03-10T04:00:00+00:00" }),
    ]);
    expect(mergeResults([game], results)).toEqual([game]);
  });
});
