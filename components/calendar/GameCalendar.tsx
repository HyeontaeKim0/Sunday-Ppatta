"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TEAM_IMAGES } from "@/components/team/teamImages";
import { getGames, getResult, getStartDate } from "@/lib/games/games";
import { findTeam, type TeamCode } from "@/lib/utils/teams";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function GameCalendar({
  teamCode,
  today,
}: {
  teamCode: TeamCode;
  /** KST 기준 YYYY-MM-DD. 서버에서 받아 하이드레이션 불일치를 막는다. */
  today: string;
}) {
  const mine = findTeam(teamCode)!;
  const start = getStartDate(teamCode, today);
  const [year, setYear] = useState(Number(start.slice(0, 4)));
  const [month, setMonth] = useState(Number(start.slice(5, 7)));
  const [selected, setSelected] = useState(start);

  const games = getGames(year, month).filter(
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

  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const move = (delta: number) => {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth() + 1);
    setSelected("");
  };

  const selectedGames = gamesByDate.get(selected) ?? [];

  return (
    <div className="flex flex-col gap-4">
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

      <p className="flex items-center justify-end gap-3 text-xs text-[#737373]">
        <span className="flex items-center gap-1">
          <span className="rounded-sm border border-[#a3a3a3] bg-white px-1 text-[10px] font-bold leading-4 text-[#111111]">
            상대
          </span>
          홈 경기
        </span>
        <span className="flex items-center gap-1">
          <span
            style={{ backgroundColor: mine.color, borderColor: mine.color }}
            className="rounded-sm border px-1 text-[10px] font-bold leading-4 text-white"
          >
            상대
          </span>
          원정 경기
        </span>
      </p>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl bg-[#e5e5e5] border border-[#e5e5e5]">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            // 요일 줄은 팀 색을 옅게 깔아 달력의 머리를 구분한다.
            style={{
              backgroundColor: `color-mix(in srgb, ${mine.color} 12%, white)`,
            }}
            className="py-2 text-center text-xs font-semibold text-[#525252]"
          >
            {weekday}
          </div>
        ))}
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`blank-${i}`} className="bg-white" />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = `${prefix}-${String(i + 1).padStart(2, "0")}`;
          const dayGame = gamesByDate.get(date)?.[0];
          const isHome = dayGame?.home === teamCode;
          const opponent = findTeam(isHome ? dayGame?.away : dayGame?.home);

          return (
            <button
              key={date}
              type="button"
              disabled={!dayGame}
              onClick={() => setSelected(date)}
              className={`flex flex-col items-center gap-1 bg-white min-h-16 py-1.5 ${
                dayGame ? "cursor-pointer" : ""
              } ${date === selected ? "outline-2 -outline-offset-2" : ""}`}
              style={date === selected ? { outlineColor: mine.color } : undefined}
            >
              <span
                className={`text-xs ${
                  date === today
                    ? "font-bold underline underline-offset-4"
                    : date < today
                      ? "text-[#737373]"
                      : ""
                }`}
              >
                {i + 1}
              </span>
              {opponent && (
                <span
                  className={`rounded-sm border px-1 text-[11px] font-bold leading-5 ${
                    isHome
                      ? "bg-white text-[#111111] border-[#a3a3a3]"
                      : "text-white"
                  }`}
                  style={
                    isHome
                      ? undefined
                      : { backgroundColor: mine.color, borderColor: mine.color }
                  }
                >
                  {opponent.short}
                </span>
              )}
              {gamesByDate.get(date)?.map((g) => {
                const result = getResult(g, teamCode);
                if (!result) return null;
                return (
                  <span
                    key={g.id}
                    className={`text-[11px] leading-none ${
                      result === "승"
                        ? "font-bold text-[#111111]"
                        : "text-[#737373]"
                    }`}
                  >
                    {result}
                  </span>
                );
              })}
            </button>
          );
        })}
        {/* 마지막 주의 남는 칸. 비워 두면 격자선 색(회색)이 그대로 보인다. */}
        {Array.from({ length: (7 - ((firstWeekday + days) % 7)) % 7 }, (_, i) => (
          <div key={`trailing-${i}`} className="bg-white" />
        ))}
      </div>

      {selectedGames.length > 0 ? (
        selectedGames.map((game) => {
          const home = findTeam(game.home)!;
          const away = findTeam(game.away)!;
          const rival = game.home === teamCode ? away : home;

          return (
            <div
              key={game.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e5e5] bg-white p-4"
            >
              <div className="flex min-w-0 flex-col gap-3">
                {game.series && (
                  <span className="text-sm font-bold">{game.series}</span>
                )}
                <span className="text-sm text-[#737373]">
                  {month}월 {Number(game.date.slice(8))}일 ·{" "}
                  {game.time && `${game.time} · `}
                  {home.stadium}
                </span>
                <span className="text-lg font-bold">
                  {/* 좁은 화면에서는 캐릭터와 한 줄에 들어가도록 짧은 이름을 쓴다. */}
                  <span className="sm:hidden">{away.short}</span>
                  <span className="hidden sm:inline">{away.name}</span>{" "}
                  {game.awayScore !== null && `${game.awayScore} `}
                  <span className="text-[#737373]">:</span>{" "}
                  {game.homeScore !== null && `${game.homeScore} `}
                  <span className="sm:hidden">{home.short}</span>
                  <span className="hidden sm:inline">{home.name}</span>
                </span>
                <span className="text-sm text-[#737373]">
                  원정 {away.short} · 홈 {home.short}
                </span>
                {game.homeScore === null && home.ticketUrl && (
                  <a
                    href={home.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold underline underline-offset-2"
                  >
                    예매하기
                  </a>
                )}
              </div>
              {/* 왼쪽은 응원팀, 오른쪽은 마주 보도록 좌우 반전한 상대팀 */}
              <div className="flex shrink-0 items-end gap-1">
                <Image
                  src={TEAM_IMAGES[mine.code]}
                  alt={mine.name}
                  sizes="80px"
                  className="h-20 w-auto sm:h-24"
                />
                <Image
                  src={TEAM_IMAGES[rival.code]}
                  alt={rival.name}
                  sizes="80px"
                  className="h-20 w-auto -scale-x-100 sm:h-24"
                />
              </div>
            </div>
          );
        })
      ) : (
        <p className="text-sm text-[#737373]">
          경기가 있는 날을 누르면 자세히 나와요.
        </p>
      )}
    </div>
  );
}
