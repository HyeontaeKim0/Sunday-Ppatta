import { fetchLiveStandings } from "@/lib/standings/source";
import type { TeamCode } from "@/lib/utils/teams";

export type StandingRow = {
  team: TeamCode;
  games: number;
  wins: number;
  losses: number;
  draws: number;
};

/** 순위표에 보여 줄 연도. 오른쪽이 최신. */
export const STANDING_YEARS = [2026, 2027] as const;
export type StandingYear = (typeof STANDING_YEARS)[number];

/**
 * 한국시리즈 우승팀. 승률로 알 수 없는 정보라 시즌이 끝나면 한 줄 추가한다.
 * 순위표의 순서는 정규시즌 기록(승률)이고, 우승팀 줄에는 왕관만 붙인다.
 */
export const KOREAN_SERIES_CHAMPION: Partial<Record<StandingYear, TeamCode>> = {
  2026: "samsung",
};

/** 개막 전 안내에 쓰는 개막일 */
export const OPENING_DAY_2027 = "3월 20일";

/**
 * 끝난 시즌의 최종 순위. 바뀌지 않으므로 파일에 둔다(2026: 공급처 값과 일치 확인, 144경기·승패 합 검산).
 * 입력 순서는 순위 순서와 같다.
 */
const FINAL_STANDINGS: Partial<Record<StandingYear, StandingRow[]>> = {
  2026: [
    { team: "kt", games: 144, wins: 90, losses: 49, draws: 5 },
    { team: "samsung", games: 144, wins: 83, losses: 58, draws: 3 },
    { team: "kia", games: 144, wins: 79, losses: 63, draws: 2 },
    { team: "lg", games: 144, wins: 78, losses: 65, draws: 1 },
    { team: "doosan", games: 144, wins: 73, losses: 66, draws: 5 },
    { team: "ssg", games: 144, wins: 65, losses: 74, draws: 5 },
    { team: "lotte", games: 144, wins: 64, losses: 77, draws: 3 },
    { team: "nc", games: 144, wins: 64, losses: 78, draws: 2 },
    { team: "hanwha", games: 144, wins: 57, losses: 83, draws: 4 },
    { team: "kiwoom", games: 144, wins: 50, losses: 90, draws: 4 },
  ],
};

export type StandingsResult =
  | { status: "ok"; rows: StandingRow[]; updatedAt: string | null }
  | { status: "before-season" }
  | { status: "error" };

/**
 * 끝난 시즌은 저장된 최종표, 진행 중인 시즌은 공급처에서 가져온다.
 * 공급처의 시즌이 요청한 연도와 다르면 그 시즌은 아직 시작 전이다.
 */
export async function getStandings(
  year: StandingYear,
): Promise<StandingsResult> {
  const final = FINAL_STANDINGS[year];
  if (final) return { status: "ok", rows: final, updatedAt: null };

  const live = await fetchLiveStandings();
  if (!live) return { status: "error" };
  if (live.season !== year) return { status: "before-season" };
  return { status: "ok", rows: live.rows, updatedAt: live.updatedAt };
}

export function parseYear(value: string | undefined): StandingYear {
  const year = Number(value);
  return (STANDING_YEARS as readonly number[]).includes(year)
    ? (year as StandingYear)
    : STANDING_YEARS[0];
}

/** 승률: 무승부를 뺀 승 / (승+패). 경기가 없으면 0. */
export function winRate({ wins, losses }: StandingRow): number {
  const played = wins + losses;
  return played === 0 ? 0 : wins / played;
}

/** 1위와의 게임차. (1위 승 - 내 승 + 내 패 - 1위 패) / 2 */
export function gamesBehind(leader: StandingRow, row: StandingRow): number {
  return (leader.wins - row.wins + (row.losses - leader.losses)) / 2;
}
