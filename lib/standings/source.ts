import { TEAMS } from "@/lib/utils/teams";
import type { StandingRow } from "@/lib/standings/standings";

/** 순위 공급처(GOLMUN TV). 무료이며 출처 링크 표시가 조건이다. */
export const STANDINGS_ENDPOINT =
  "https://thesportswave.net/api/public/v1/standings/kbo";
export const STANDINGS_ATTRIBUTION = {
  text: "Data: GOLMUN TV",
  url: "https://thesportswave.net/kbo-standings",
};

export type LiveStandings = {
  season: number;
  updatedAt: string;
  rows: StandingRow[];
};

type ApiRow = {
  rank?: unknown;
  team_ko?: unknown;
  played?: unknown;
  won?: unknown;
  lost?: unknown;
  ties?: unknown;
};

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

/**
 * 공급처 응답을 우리 형식으로 바꾼다. 모양이 예상과 다르면 null.
 * 10개 팀이 한 번씩 모두 있어야 하고, 승·패·무가 정수여야 한다.
 */
export function parseLiveStandings(json: unknown): LiveStandings | null {
  if (typeof json !== "object" || json === null) return null;
  const body = json as {
    season?: unknown;
    updated_at?: unknown;
    tables?: { rows?: ApiRow[] }[];
  };

  const season = Number(body.season);
  const apiRows = body.tables?.[0]?.rows;
  if (!Number.isInteger(season) || !Array.isArray(apiRows)) return null;
  if (typeof body.updated_at !== "string") return null;

  const rows: StandingRow[] = [];
  for (const row of apiRows) {
    const team = TEAMS.find((t) => t.name === row.team_ko);
    if (!team) return null;
    if (!isCount(row.won) || !isCount(row.lost) || !isCount(row.ties)) {
      return null;
    }
    rows.push({
      team: team.code,
      games: isCount(row.played) ? row.played : row.won + row.lost + row.ties,
      wins: row.won,
      losses: row.lost,
      draws: row.ties,
    });
  }

  if (rows.length !== TEAMS.length) return null;
  if (new Set(rows.map((r) => r.team)).size !== TEAMS.length) return null;

  return { season, updatedAt: body.updated_at, rows };
}

/** 현재 시즌 순위. 1시간 동안 서버에 캐시하고, 실패하면 null. */
export async function fetchLiveStandings(): Promise<LiveStandings | null> {
  try {
    const response = await fetch(STANDINGS_ENDPOINT, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return parseLiveStandings(await response.json());
  } catch {
    return null;
  }
}
