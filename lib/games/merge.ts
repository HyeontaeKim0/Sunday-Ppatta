import { CANCELED_STATUSES } from "@/lib/games/apiSports";
import type { Game } from "@/lib/games/games";
import type { StoredResult } from "@/lib/games/results";
import type { TeamCode } from "@/lib/utils/teams";

/** 2027 정규시즌 개막일. 그 전의 시범경기 결과는 달력에 넣지 않는다. */
const SEASON_START = "2027-03-20";

const keyOf = (g: { date: string; home: string; away: string }) =>
  `${g.date}|${g.home}|${g.away}`;

/**
 * 일정에 받아 온 결과를 채운다. 더블헤더는 시간 순서대로 짝짓고,
 * 일정에 없는 경기(취소 뒤 다시 잡힌 날, 포스트시즌)는 새로 더한다.
 */
export function mergeResults(games: Game[], results: StoredResult[]): Game[] {
  const pending = new Map<string, StoredResult[]>();
  for (const result of [...results].sort((a, b) =>
    a.time.localeCompare(b.time),
  )) {
    if (result.date < SEASON_START) continue;
    const key = keyOf(result);
    pending.set(key, [...(pending.get(key) ?? []), result]);
  }
  if (pending.size === 0) return games;

  const apply = (game: Game, result: StoredResult): Game => ({
    ...game,
    time: game.time ?? result.time,
    homeScore: result.homeScore,
    awayScore: result.awayScore,
    canceled: CANCELED_STATUSES.has(result.status),
  });

  const merged = games.map((game) => {
    if (game.homeScore !== null) return game;
    const result = pending.get(keyOf(game))?.shift();
    return result ? apply(game, result) : game;
  });

  const added = [...pending.values()].flat().map((result) =>
    apply(
      {
        id: `${result.date}-${result.time}-${result.home}`,
        date: result.date,
        time: result.time,
        home: result.home as TeamCode,
        away: result.away as TeamCode,
        homeScore: null,
        awayScore: null,
      },
      result,
    ),
  );

  return [...merged, ...added].sort((a, b) => a.date.localeCompare(b.date));
}
