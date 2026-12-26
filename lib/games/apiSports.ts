import type { StoredResult } from "@/lib/games/results";
import type { TeamCode } from "@/lib/utils/teams";

/** 최종 점수 공급처(API-Sports). 무료 요금제는 date= 조회가 어제~내일만 된다. */
export const API_SPORTS_URL = "https://v1.baseball.api-sports.io";
const KBO_LEAGUE_ID = 5;

const TEAM_CODES: Record<string, TeamCode> = {
  "Samsung Lions": "samsung",
  "KIA Tigers": "kia",
  "LG Twins": "lg",
  "Doosan Bears": "doosan",
  "KT Wiz Suwon": "kt",
  "SSG Landers": "ssg",
  "Lotte Giants": "lotte",
  "Hanwha Eagles": "hanwha",
  "NC Dinos": "nc",
  "Kiwoom Heroes": "kiwoom",
};

const FINISHED = new Set(["FT", "AOT"]);
export const CANCELED_STATUSES = new Set(["POST", "CANC", "ABD"]);

export type ApiGame = {
  id?: number;
  date?: string;
  league?: { id?: number };
  status?: { short?: string };
  teams?: { home?: { name?: string }; away?: { name?: string } };
  scores?: {
    home?: { total?: number | null };
    away?: { total?: number | null };
  };
};

export type FetchedResult = StoredResult & { externalId: number };

/** KBO의 끝났거나 취소된 경기만 남긴다. 진행 중·예정·올스타전은 버린다. */
export function parseGames(games: ApiGame[]): FetchedResult[] {
  return games.flatMap((game) => {
    const home = TEAM_CODES[game.teams?.home?.name ?? ""];
    const away = TEAM_CODES[game.teams?.away?.name ?? ""];
    const status = game.status?.short ?? "";
    const finished = FINISHED.has(status);
    const homeScore = game.scores?.home?.total ?? null;
    const awayScore = game.scores?.away?.total ?? null;
    if (game.league?.id !== KBO_LEAGUE_ID || !game.id || !game.date) return [];
    if (!home || !away) return [];
    if (!finished && !CANCELED_STATUSES.has(status)) return [];
    if (finished && (homeScore === null || awayScore === null)) return [];

    const kst = new Date(
      Date.parse(game.date) + 9 * 60 * 60 * 1000,
    ).toISOString();
    return [
      {
        externalId: game.id,
        date: kst.slice(0, 10),
        time: kst.slice(11, 16),
        home,
        away,
        homeScore: finished ? homeScore : null,
        awayScore: finished ? awayScore : null,
        status,
      },
    ];
  });
}

/** 하루치 경기. date는 UTC 기준 YYYY-MM-DD (KBO 경기 시각은 KST와 날짜가 같다). */
export async function fetchGames(
  date: string,
  key: string,
): Promise<FetchedResult[]> {
  const response = await fetch(`${API_SPORTS_URL}/games?date=${date}`, {
    headers: { "x-apisports-key": key },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`API-Sports ${response.status}`);
  const body = (await response.json()) as {
    errors?: object;
    response?: ApiGame[];
  };
  // 요금제 제한 같은 오류도 200으로 온다.
  if (body.errors && Object.keys(body.errors).length > 0) {
    throw new Error(`API-Sports ${JSON.stringify(body.errors)}`);
  }
  return parseGames(body.response ?? []);
}
