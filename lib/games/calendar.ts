import type { Game } from "@/lib/games/games";
import type { TeamCode } from "@/lib/utils/teams";

/** 한 주 안에서 같은 상대·같은 홈/원정으로 이어지는 날들. */
export type Series = {
  /** 월요일이 0 */
  start: number;
  length: number;
  opponent: TeamCode;
  isHome: boolean;
};

export type Week = {
  /** 월요일부터 7칸. 그 달이 아니면 null */
  days: (string | null)[];
  series: Series[];
};

/** 월요일에 시작하는 달력의 주 목록. `games`는 그 팀의 그 달 경기다. */
export function buildMonthWeeks(
  year: number,
  month: number,
  games: Game[],
  team: TeamCode,
): Week[] {
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = `${year}-${String(month).padStart(2, "0")}`;

  return Array.from({ length: Math.ceil((offset + count) / 7) }, (_, w) => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = w * 7 + i - offset + 1;
      return day >= 1 && day <= count
        ? `${prefix}-${String(day).padStart(2, "0")}`
        : null;
    });

    const series: Series[] = [];
    days.forEach((date, i) => {
      const game = games.find((g) => g.date === date);
      if (!game) return;
      const isHome = game.home === team;
      const opponent = isHome ? game.away : game.home;
      const last = series.at(-1);
      if (
        last &&
        last.start + last.length === i &&
        last.opponent === opponent &&
        last.isHome === isHome
      ) {
        last.length++;
      } else {
        series.push({ start: i, length: 1, opponent, isHome });
      }
    });

    return { days, series };
  });
}
