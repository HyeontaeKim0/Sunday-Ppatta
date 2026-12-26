import { describe, expect, it } from "vitest";
import type { Game } from "@/lib/games/games";
import { buildTicket, ticketResult } from "@/lib/tickets/ticket";

const game: Game = {
  id: "g1",
  date: "2027-03-20",
  time: null,
  home: "lg",
  away: "hanwha",
  homeScore: null,
  awayScore: null,
};
const input = { gameId: "g1", homeScore: 5, awayScore: 2, weather: "sun" };
const build = (body: object, over: Partial<Game> = {}, team = "lg") =>
  buildTicket(body, [{ ...game, ...over }], team, "2027-03-20");

describe("buildTicket", () => {
  it("날짜와 팀은 일정에서, 점수는 입력에서 가져온다", () => {
    const ticket = build({ ...input, home: "kia", seat: " 112블록 " });
    expect(ticket).toMatchObject({
      ok: true,
      value: { home: "lg", homeScore: 5, seat: "112블록" },
    });
  });

  it("일정에 점수가 있으면 입력값을 무시한다", () => {
    const ticket = build(input, { homeScore: 1, awayScore: 3 });
    expect(ticket).toMatchObject({
      ok: true,
      value: { homeScore: 1, awayScore: 3 },
    });
  });

  it("다른 팀 경기, 미래, 취소, 잘못된 값은 거절한다", () => {
    expect(build(input, {}, "kia").ok).toBe(false);
    expect(build(input, { date: "2027-03-21" }).ok).toBe(false);
    expect(build(input, { canceled: true }).ok).toBe(false);
    expect(build({ ...input, homeScore: -1 }).ok).toBe(false);
    expect(build({ ...input, weather: "toString" }).ok).toBe(false);
    expect(build({ ...input, memo: "가".repeat(201) }).ok).toBe(false);
  });
});

describe("ticketResult", () => {
  it("응원팀 기준으로 승패를 낸다", () => {
    const ticket = build({ ...input }, {}, "hanwha");
    expect(ticket.ok && ticketResult({ id: "1", ...ticket.value })).toBe("패");
  });
});
