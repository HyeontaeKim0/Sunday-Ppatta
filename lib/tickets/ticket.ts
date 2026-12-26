import type { Game } from "@/lib/games/games";
import { getResult } from "@/lib/games/games";
import type { TeamCode } from "@/lib/utils/teams";

export const WEATHERS = { sun: "맑음", cloud: "흐림", rain: "비" } as const;
export type Weather = keyof typeof WEATHERS;

export const LIMITS = { seat: 30, pitcher: 20, memo: 200 } as const;

export type TicketData = {
  id: string;
  gameId: string;
  team: string;
  date: string;
  time: string | null;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  seat: string;
  pitcher: string;
  memo: string;
  weather: string;
};

export type NewTicket = Omit<TicketData, "id">;

export const isWeather = (value: unknown): value is Weather =>
  typeof value === "string" && Object.hasOwn(WEATHERS, value);

const isScore = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 99;

/** 티켓의 승·무·패 (만들 때의 응원팀 기준) */
export function ticketResult(t: TicketData): "승" | "무" | "패" {
  return getResult(t as unknown as Game, t.team as TeamCode)!;
}

/**
 * 요청을 검사해 저장할 값을 만든다. 날짜와 팀은 일정에서 가져오고,
 * 점수는 일정에 있으면 그것을, 없을 때만 사용자가 넣은 값을 쓴다.
 */
export function buildTicket(
  body: unknown,
  games: Game[],
  team: string,
  today: string,
): { ok: true; value: NewTicket } | { ok: false; error: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const fail = (error: string) => ({ ok: false, error }) as const;

  const game = games.find((g) => g.id === input.gameId);
  if (!game) return fail("경기를 골라 주세요.");
  if (game.home !== team && game.away !== team) {
    return fail("응원팀의 경기만 티켓으로 만들 수 있어요.");
  }
  if (game.date > today) return fail("아직 열리지 않은 경기예요.");
  if (game.canceled) return fail("취소된 경기예요.");

  const homeScore = game.homeScore ?? input.homeScore;
  const awayScore = game.awayScore ?? input.awayScore;
  if (!isScore(homeScore) || !isScore(awayScore)) {
    return fail("점수를 0에서 99 사이로 넣어 주세요.");
  }
  if (!isWeather(input.weather)) return fail("날씨를 골라 주세요.");

  const text = { seat: "", pitcher: "", memo: "" };
  for (const key of ["seat", "pitcher", "memo"] as const) {
    const value = typeof input[key] === "string" ? input[key].trim() : "";
    if (value.length > LIMITS[key]) return fail("글자 수가 너무 많아요.");
    text[key] = value;
  }

  return {
    ok: true,
    value: {
      gameId: game.id,
      team,
      date: game.date,
      time: game.time,
      home: game.home,
      away: game.away,
      homeScore,
      awayScore,
      weather: input.weather,
      ...text,
    },
  };
}
