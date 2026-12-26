"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TeamCharacter, { characterSrc } from "@/components/team/TeamCharacter";
import { buildMonthWeeks } from "@/lib/games/calendar";
import {
  GAMES,
  getGames,
  getLastGameDate,
  getResult,
  getStartDate,
} from "@/lib/games/games";
import { mergeResults } from "@/lib/games/merge";
import type { StoredResult } from "@/lib/games/results";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

export default function GameCalendar({
  teamCode,
  today,
  results,
}: {
  teamCode: TeamCode;
  /** KST 기준 YYYY-MM-DD. 서버에서 받아 하이드레이션 불일치를 막는다. */
  today: string;
  /** DB에 저장해 둔 경기 결과 */
  results: StoredResult[];
}) {
  const mine = findTeam(teamCode)!;
  const start = getStartDate(teamCode, today);
  const [year, setYear] = useState(Number(start.slice(0, 4)));
  const [month, setMonth] = useState(Number(start.slice(5, 7)));
  const [selected, setSelected] = useState(start);

  const allGames = mergeResults(GAMES, results);
  const games = getGames(year, month, allGames).filter(
    (game) => game.home === teamCode || game.away === teamCode,
  );
  // 더블헤더는 하루에 두 경기다.
  const gamesByDate = new Map<string, typeof games>();
  for (const game of games) {
    gamesByDate.set(game.date, [...(gamesByDate.get(game.date) ?? []), game]);
  }

  const record = { 승: 0, 무: 0, 패: 0 };
  for (const g of games) {
    const result = getResult(g, teamCode);
    if (result) record[result]++;
  }
  const hasResults = record.승 + record.무 + record.패 > 0;
  const homeCount = games.filter((game) => game.home === teamCode).length;
  const summary = [
    { label: "경기", count: games.length },
    { label: "홈", count: homeCount },
    { label: "원정", count: games.length - homeCount },
  ];

  const weeks = buildMonthWeeks(year, month, games, teamCode);

  // 날짜를 누른 뒤에 받으면 캐릭터가 늦게 뜨므로, 이 달에 나올 그림을 미리 받는다.
  for (const game of games) {
    for (const code of [game.home, game.away]) {
      preload(characterSrc(code, getResult(game, code) ?? "예정"), {
        as: "image",
      });
    }
  }

  const restImage = `/characters/${teamCode}-full.png`;
  preload(restImage, { as: "image" });

  const move = (delta: number) => {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    const nextYear = next.getUTCFullYear();
    const nextMonth = next.getUTCMonth() + 1;
    // 넘긴 달의 첫 경기를 바로 보여 준다.
    const [firstDate] = getGames(nextYear, nextMonth, allGames)
      .filter((game) => game.home === teamCode || game.away === teamCode)
      .map((game) => game.date)
      .sort();
    setYear(nextYear);
    setMonth(nextMonth);
    setSelected(firstDate ?? "");
  };

  const selectedGames = gamesByDate.get(selected) ?? [];
  // 경기 카드 대신 보여 줄 안내. 달 전체가 비었으면 날짜를 누르지 않아도 보인다.
  let rest: { date?: string; message: string } | null = null;
  if (games.length === 0) {
    const yearMonth = `${year}-${String(month).padStart(2, "0")}`;
    rest = {
      message: [12, 1, 2].includes(month)
        ? "비시즌이에요"
        : yearMonth > getLastGameDate(teamCode).slice(0, 7)
          ? "아직 일정이 나오지 않았어요"
          : "등록된 경기가 없어요",
    };
  } else if (selected && selectedGames.length === 0) {
    const day = new Date(`${selected}T00:00:00Z`).getUTCDay();
    rest = {
      date: `${month}월 ${Number(selected.slice(8))}일(${WEEKDAYS[(day + 6) % 7]})`,
      message: "야구 없는 날이에요",
    };
  }

  return (
    <div className="flex flex-col gap-4 mt-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="이전 달"
          className="p-2 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-base font-bold">
            {year}년 {month}월
          </span>
          {hasResults && (
            <span className="text-xs text-[#737373]">
              {record.승}승 {record.무 > 0 && `${record.무}무 `}
              {record.패}패
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="다음 달"
          className="p-2 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {games.length > 0 && (
        <dl className="grid grid-cols-3 divide-x divide-[#f2f4f6] rounded-xl bg-white py-3 text-center">
          {summary.map(({ label, count }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <dt className="text-xs text-[#8b95a1]">{label}</dt>
              <dd className="font-title text-xl leading-none">{count}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* 선 없는 월 달력. 한 시리즈는 띠 하나로 이어 그린다(홈: 흰 바탕에 테두리, 원정: 팀 색 채움 — 흰 유니폼이 홈). */}
      <div className="rounded-xl bg-white px-1 py-2">
        <div className="grid grid-cols-7 pb-1 text-center text-xs text-[#737373]">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div key={w} className="grid grid-cols-7 grid-rows-[auto_auto] py-1">
            {week.series.map((series) => (
              <div
                key={series.start}
                aria-hidden
                style={{
                  gridColumn: `${series.start + 1} / span ${series.length}`,
                  gridRow: 2,
                  ...(!series.isHome
                    ? {
                        backgroundColor: `color-mix(in srgb, ${mine.color} 16%, white)`,
                      }
                    : {
                        border: `1.5px solid color-mix(in srgb, ${mine.color} 45%, white)`,
                      }),
                }}
                className="mx-0.5 flex h-11 justify-center overflow-hidden rounded-lg pt-1 text-xs font-bold leading-4"
              >
                {findTeam(series.opponent)!.short}
              </div>
            ))}
            {week.days.map((date, i) => {
              if (!date) return null;
              const dayGames = gamesByDate.get(date);
              const isSelected = date === selected;

              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelected(date)}
                  aria-label={`${month}월 ${Number(date.slice(8))}일`}
                  aria-pressed={isSelected}
                  style={{ gridColumn: i + 1, gridRow: "1 / span 2" }}
                  className="relative flex cursor-pointer flex-col items-center"
                >
                  <span
                    style={
                      isSelected ? { backgroundColor: mine.color } : undefined
                    }
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                      isSelected
                        ? "font-bold text-white"
                        : dayGames
                          ? "text-[#111111]"
                          : "text-[#a3a3a3]"
                    } ${date === today ? "font-bold underline underline-offset-4" : ""}`}
                  >
                    {Number(date.slice(8))}
                  </span>
                  {/* 띠의 아랫줄: 지난 경기는 결과, 예정 경기는 점 */}
                  <span
                    className={`flex items-end gap-0.5 text-xs leading-4 ${
                      week.series.length > 0 ? "h-11 pb-1" : "h-1"
                    }`}
                  >
                    {dayGames?.map((g) => {
                      const result = getResult(g, teamCode);
                      return (
                        <span
                          key={g.id}
                          style={
                            result === "승" ? { color: mine.color } : undefined
                          }
                          className={
                            result === "승"
                              ? "font-extrabold"
                              : result === "무"
                                ? "text-[#525252]"
                                : "text-[#a3a3a3]"
                          }
                        >
                          {result ?? (g.canceled ? "취소" : "·")}
                        </span>
                      );
                    })}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {rest ? (
        <div className="rounded-2xl bg-white px-4 py-4 text-center">
          {rest.date && <p className="text-xs text-[#8b95a1]">{rest.date}</p>}
          <Image
            src={restImage}
            alt=""
            width={300}
            height={340}
            unoptimized
            loading="eager"
            className="mt-4 h-28 w-full object-contain object-bottom"
          />
          <p className="mt-3 text-base font-bold">{rest.message}</p>
        </div>
      ) : (
        selectedGames.map((game) => {
          const home = findTeam(game.home)!;
          const rival = findTeam(
            game.home === teamCode ? game.away : game.home,
          )!;
          const day = new Date(`${game.date}T00:00:00Z`).getUTCDay();
          const played = game.homeScore !== null;
          const daysLeft = Math.round(
            (Date.parse(game.date) - Date.parse(today)) / 86_400_000,
          );
          // 왼쪽은 응원팀, 오른쪽은 상대팀. 점수도 같은 순서다.
          const sides = [mine, rival].map((team) => ({
            team,
            isHome: team.code === game.home,
            score: team.code === game.home ? game.homeScore : game.awayScore,
            result: getResult(game, team.code),
          }));
          const [left, right] = sides.map((side) => (
            <div
              key={side.team.code}
              className="flex min-w-0 flex-col items-center gap-2"
            >
              <TeamCharacter
                team={side.team.code}
                result={side.result ?? "예정"}
              />
              <div className="flex flex-col items-center">
                <span className="text-base font-bold leading-6">
                  {side.team.short}
                </span>
                <span className="text-xs text-[#8b95a1]">
                  {side.isHome ? "홈" : "원정"}
                </span>
              </div>
            </div>
          ));

          return (
            <div key={game.id} className="rounded-2xl bg-white px-4 py-4">
              <p className="text-center text-xs text-[#8b95a1]">
                {game.series && `${game.series} · `}
                {month}월 {Number(game.date.slice(8))}일(
                {WEEKDAYS[(day + 6) % 7]}){game.time && ` ${game.time}`} ·{" "}
                {getStadiumLabel(game.home, game.date)}
              </p>

              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                {left}
                {game.canceled ? (
                  <p className="font-title text-2xl leading-none text-[#b0b8c1]">
                    취소
                  </p>
                ) : played ? (
                  <p className="flex items-center gap-2 font-title text-3xl leading-none">
                    <span
                      className={
                        sides[0].result === "패" ? "text-[#b0b8c1]" : ""
                      }
                    >
                      {sides[0].score}
                    </span>
                    <span className="text-xl text-[#b0b8c1]">:</span>
                    <span
                      className={
                        sides[1].result === "패" ? "text-[#b0b8c1]" : ""
                      }
                    >
                      {sides[1].score}
                    </span>
                  </p>
                ) : (
                  // VS 위에 작게 D-day를 얹는다.
                  <div className="flex flex-col items-center gap-1.5">
                    {daysLeft >= 0 && (
                      <span
                        style={{ color: mine.color }}
                        className="font-title text-sm leading-none"
                      >
                        {daysLeft === 0 ? "D-DAY" : `D-${daysLeft}`}
                      </span>
                    )}
                    <span className="font-title text-3xl leading-none text-[#b0b8c1]">
                      VS
                    </span>
                  </div>
                )}
                {right}
              </div>

              {/* 지난 경기(또는 오늘)는 직관 티켓으로 남길 수 있다. */}
              {!game.canceled && game.date <= today && (
                <Link
                  href={`/tickets?game=${encodeURIComponent(game.id)}`}
                  className="mt-4 flex h-11 items-center justify-center rounded-xl border border-[#e1e4e9] text-sm font-bold"
                >
                  직관 티켓 만들기
                </Link>
              )}

              {!played && !game.canceled && home.ticketUrl && (
                <a
                  href={home.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${mine.color} 12%, white)`,
                  }}
                  className="mt-4 flex h-11 items-center justify-center rounded-xl text-sm font-bold"
                >
                  예매하기
                </a>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
