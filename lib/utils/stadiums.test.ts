import { describe, expect, it } from "vitest";
import {
  findStadium,
  getMapQuery,
  getStadiumByTeam,
  getStadiumTags,
  getStadiumTeams,
  STADIUMS,
} from "@/lib/utils/stadiums";
import { TEAMS } from "@/lib/utils/teams";

describe("구장", () => {
  it("모든 팀이 구장과 이어진다", () => {
    for (const team of TEAMS) {
      expect(getStadiumByTeam(team.code)).toBeDefined();
    }
  });

  it("id가 겹치지 않고 이름은 태그 길이(20자) 이내다", () => {
    expect(new Set(STADIUMS.map((s) => s.id)).size).toBe(STADIUMS.length);
    for (const stadium of STADIUMS) {
      expect(stadium.name.length).toBeLessThanOrEqual(20);
    }
  });

  it("서울올림픽주경기장(id jamsil)은 LG와 두산이 함께 쓴다", () => {
    const jamsil = findStadium("jamsil")!;

    expect(
      getStadiumTeams(jamsil)
        .map((t) => t.code)
        .sort(),
    ).toEqual(["doosan", "lg"]);
  });

  it("지도 검색어는 mapQuery가 있으면 그것을, 없으면 이름을 쓴다", () => {
    expect(getMapQuery(findStadium("jamsil")!)).toBe("잠실종합운동장 올림픽주경기장");
    expect(getMapQuery(findStadium("gocheok")!)).toBe("고척 스카이돔");
  });

  it("구장 이름이 바뀐 곳은 옛 태그도 함께 찾는다", () => {
    expect(getStadiumTags("서울올림픽주경기장")).toEqual([
      "서울올림픽주경기장",
      "잠실야구장",
    ]);
    expect(getStadiumTags("고척 스카이돔")).toEqual(["고척 스카이돔"]);
  });
});
