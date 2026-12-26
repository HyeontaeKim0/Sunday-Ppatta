/**
 * 2026 시즌: 정규시즌 720경기와 포스트시즌 결과 [날짜, 시간, 원정, 홈, 원정 점수, 홈 점수].
 * 출처: github.com/dentearl/kbo-data (KBO 홈페이지를 자동 수집한 비공식 자료, 2026-12-14 받음).
 * 포스트시즌 행은 끝에 "한국시리즈 1차전" 같은 이름이 더 있다.
 *
 * 2027 시즌: KBO 공지 첨부 "2027 KBO 정규시즌 경기 일정"(2026-12-18 발표) [날짜, 원정, 홈].
 * 8/29까지 팀당 135경기만 편성돼 있고 경기 시간은 표에 없다. 나머지 45경기는 발표되면 추가한다.
 */
import type { TeamCode } from "@/lib/utils/teams";
import regular from "@/lib/games/games2026.json";
import postseason from "@/lib/games/postseason2026.json";
import schedule2027 from "@/lib/games/games2027.json";

export type Game = {
  id: string;
  /** YYYY-MM-DD (KST) */
  date: string;
  /** 시간이 아직 발표되지 않은 경기는 null */
  time: string | null;
  home: TeamCode;
  away: TeamCode;
  /** 아직 치르지 않은 경기는 null */
  homeScore: number | null;
  awayScore: number | null;
  /** 포스트시즌 경기만 있다. */
  series?: string;
  /** 우천 등으로 취소된 경기 */
  canceled?: boolean;
};

type Row = [string, string, TeamCode, TeamCode, number, number, string?];

const played: Game[] = ([...regular, ...postseason] as unknown as Row[]).map(
  ([date, time, away, home, awayScore, homeScore, series]) => ({
    id: `${date}-${time}-${home}`,
    date,
    time,
    away,
    home,
    awayScore,
    homeScore,
    series,
  }),
);

const upcoming: Game[] = (schedule2027 as unknown as [string, TeamCode, TeamCode][]).map(
  ([date, away, home]) => ({
    id: `${date}--${home}`,
    date,
    time: null,
    away,
    home,
    awayScore: null,
    homeScore: null,
  }),
);

export const GAMES: Game[] = [...played, ...upcoming];

/** 팀의 마지막 경기 날. */
export function getLastGameDate(team: TeamCode): string {
  return GAMES.filter((g) => g.home === team || g.away === team).at(-1)!.date;
}

/** 캘린더가 처음 열릴 날: 오늘 이후 첫 경기, 시즌이 끝났으면 마지막 경기. */
export function getStartDate(team: TeamCode, today: string): string {
  const mine = GAMES.filter((g) => g.home === team || g.away === team);
  return (mine.find((g) => g.date >= today) ?? mine.at(-1)!).date;
}

/** month는 1~12. */
export function getGames(
  year: number,
  month: number,
  games: Game[] = GAMES,
): Game[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  return games.filter((game) => game.date.startsWith(prefix));
}

/** 해당 팀 기준의 승·무·패. 아직 치르지 않은 경기는 null. */
export function getResult(game: Game, team: TeamCode): "승" | "무" | "패" | null {
  if (game.homeScore === null || game.awayScore === null) return null;
  const diff =
    (game.homeScore - game.awayScore) * (game.home === team ? 1 : -1);
  return diff > 0 ? "승" : diff < 0 ? "패" : "무";
}

function daysBetween(from: string, to: string): number {
  const day = (d: string) => Date.parse(`${d}T00:00:00Z`);
  return Math.round((day(to) - day(from)) / 86_400_000);
}

/**
 * 팀의 다음 경기(오늘 포함)와 남은 날. 점수가 없는 경기만 센다.
 * 편성된 경기가 모두 끝났으면 null. today는 KST YYYY-MM-DD.
 */
export function getNextGame(
  team: TeamCode,
  today: string,
): { game: Game; daysLeft: number; isOpening: boolean } | null {
  const game = GAMES.find(
    (g) =>
      g.date >= today &&
      g.homeScore === null &&
      (g.home === team || g.away === team),
  );
  if (!game) return null;
  return {
    game,
    daysLeft: daysBetween(today, game.date),
    isOpening: game.date === upcoming[0]?.date,
  };
}
