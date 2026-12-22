import { describe, expect, it } from "vitest";
import { parseLiveStandings } from "@/lib/standings/source";
import { TEAMS } from "@/lib/utils/teams";

const body = (overrides: object = {}) => ({
  season: "2027",
  updated_at: "2027-04-01T10:00:00Z",
  tables: [
    {
      rows: TEAMS.map((team, i) => ({
        rank: i + 1,
        team_ko: team.name as string,
        played: 10,
        won: 6 - (i % 3),
        lost: 3 + (i % 3),
        ties: 1,
      })),
    },
  ],
  ...overrides,
});

describe("순위 공급처 응답 해석", () => {
  it("정상 응답을 우리 형식으로 바꾼다", () => {
    const result = parseLiveStandings(body());
    expect(result?.season).toBe(2027);
    expect(result?.rows).toHaveLength(10);
    expect(result?.rows[0]).toEqual({
      team: "samsung",
      games: 10,
      wins: 6,
      losses: 3,
      draws: 1,
    });
  });

  it("모르는 팀 이름이 있으면 거절한다", () => {
    const json = body();
    json.tables[0].rows[0].team_ko = "없는 팀";
    expect(parseLiveStandings(json)).toBeNull();
  });

  it("팀이 10개가 아니면 거절한다", () => {
    const json = body();
    json.tables[0].rows.pop();
    expect(parseLiveStandings(json)).toBeNull();
  });

  it("같은 팀이 두 번 나오면 거절한다", () => {
    const json = body();
    json.tables[0].rows[1].team_ko = json.tables[0].rows[0].team_ko;
    expect(parseLiveStandings(json)).toBeNull();
  });

  it("승·패·무가 숫자가 아니면 거절한다", () => {
    const json = body();
    (json.tables[0].rows[0] as { won: unknown }).won = "6";
    expect(parseLiveStandings(json)).toBeNull();
  });

  it("엉뚱한 응답은 거절한다", () => {
    expect(parseLiveStandings(null)).toBeNull();
    expect(parseLiveStandings({})).toBeNull();
  });
});
