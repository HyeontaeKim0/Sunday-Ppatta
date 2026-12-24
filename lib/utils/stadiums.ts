import { findTeam, TEAMS, type TeamCode } from "@/lib/utils/teams";

/**
 * 구장 목록. name은 지도 검색어로도 쓰이고 후기 글의 태그가 되므로 20자 이내로 둔다.
 * city는 teams.ts의 stadium 값과 같아야 팀과 이어진다. label은 경기 카드에 쓰는 짧은 표기.
 */
export const STADIUMS = [
  // 2027시즌부터 LG·두산의 홈. id와 city는 URL·팀 연결·짧은 표기 때문에 "잠실" 그대로 둔다.
  // 카카오에서 name으로 찾으면 단지 전체(잠실종합운동장)가 나와서 지도 검색어를 따로 둔다.
  {
    id: "jamsil",
    city: "잠실",
    label: "잠실 · 올림픽주경기장",
    name: "서울올림픽주경기장",
    mapQuery: "잠실종합운동장 올림픽주경기장",
  },
  {
    id: "gocheok",
    city: "고척",
    label: "고척 · 스카이돔",
    name: "고척 스카이돔",
  },
  {
    id: "incheon",
    city: "인천",
    label: "인천 · 랜더스필드",
    name: "인천SSG랜더스필드",
  },
  {
    id: "suwon",
    city: "수원",
    label: "수원 · KT 위즈 파크",
    name: "수원 KT 위즈 파크",
  },
  {
    id: "daejeon",
    city: "대전",
    label: "대전 · 한화생명 볼파크",
    name: "대전 한화생명 볼파크",
  },
  {
    id: "daegu",
    city: "대구",
    label: "대구 · 라이온즈파크",
    name: "대구삼성라이온즈파크",
  },
  {
    id: "gwangju",
    city: "광주",
    label: "광주 · 챔피언스필드",
    name: "광주-기아 챔피언스 필드",
  },
  { id: "sajik", city: "사직", label: "사직야구장", name: "사직야구장" },
  { id: "changwon", city: "창원", label: "창원 · NC파크", name: "창원NC파크" },
] as const;

export type Stadium = (typeof STADIUMS)[number];

/** 구장 이름이 바뀌기 전에 후기 글에 붙은 태그. 현재 이름 → 옛 이름들. */
const LEGACY_STADIUM_TAGS: Record<string, string[]> = {
  서울올림픽주경기장: ["잠실야구장"],
};

/** 이 구장 태그로 볼 수 있는 모든 이름(현재 이름 + 옛 이름). 후기 글을 찾을 때 쓴다. */
export function getStadiumTags(name: string): string[] {
  return [name, ...(LEGACY_STADIUM_TAGS[name] ?? [])];
}

export function findStadium(id: string | null | undefined) {
  return STADIUMS.find((stadium) => stadium.id === id);
}

export function getStadiumByTeam(code: TeamCode): Stadium | undefined {
  const city = findTeam(code)?.stadium;
  return STADIUMS.find((stadium) => stadium.city === city);
}

/** 경기 카드의 "도시 · 구장" 표기. 2026시즌까지의 잠실 경기는 잠실야구장에서 열렸다. */
export function getStadiumLabel(home: TeamCode, date: string): string {
  const stadium = getStadiumByTeam(home)!;
  return stadium.id === "jamsil" && date < "2027"
    ? "잠실야구장"
    : stadium.label;
}

/** 이 구장을 홈으로 쓰는 팀들 */
export function getStadiumTeams(stadium: Stadium) {
  return TEAMS.filter((team) => team.stadium === stadium.city);
}

/** 카카오에서 구장을 찾는 검색어. 이름과 다르게 찾아야 하는 구장만 mapQuery를 둔다. */
export function getMapQuery(stadium: Stadium): string {
  return "mapQuery" in stadium ? stadium.mapQuery : stadium.name;
}
