"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { Game } from "@/lib/games/games";
import { shortName, weekday } from "./format";

const monthLabel = (month: string) =>
  `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`;

/** 한 줄: 날짜 · 상대 · 홈/원정 · 우리 팀 기준 승패와 점수 */
function Row({ game, team }: { game: Game; team: string }) {
  const home = game.home === team;
  const mine = home ? game.homeScore : game.awayScore;
  const theirs = home ? game.awayScore : game.homeScore;

  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className="w-12 shrink-0 text-center">
        <b className="block text-lg leading-6">{Number(game.date.slice(8))}</b>
        <span className="block text-xs text-[#8b95a1]">
          {weekday(game.date)}요일
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px]">
          {shortName(home ? game.away : game.home)}
        </b>
        <span className="block text-xs text-[#8b95a1]">
          {home ? "홈" : "원정"}
        </span>
      </span>
      {mine === null || theirs === null ? (
        <span className="shrink-0 text-sm text-[#8b95a1]">{game.time}</span>
      ) : (
        <span
          className={`shrink-0 text-sm font-bold tabular-nums ${
            mine > theirs ? "text-signature" : "text-[#8b95a1]"
          }`}
        >
          {mine > theirs ? "승" : mine < theirs ? "패" : "무"} {mine}:{theirs}
        </span>
      )}
    </span>
  );
}

export default function GamePicker({
  games,
  team,
  value,
  onChange,
}: {
  games: Game[];
  team: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const selected = games.find((g) => g.id === value)!;
  const months = [...new Set(games.map((g) => g.date.slice(0, 7)))].sort();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(selected.date.slice(0, 7));
  const index = months.indexOf(month);

  const arrow = (step: -1 | 1, label: string, Icon: typeof ChevronLeft) => (
    <button
      type="button"
      aria-label={label}
      disabled={!months[index + step]}
      onClick={() => setMonth(months[index + step])}
      className="cursor-pointer p-2 disabled:cursor-default disabled:opacity-25"
    >
      <Icon size={20} />
    </button>
  );

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-[#8b95a1]">간 경기</span>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setMonth(selected.date.slice(0, 7));
          setOpen((v) => !v);
        }}
        className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e1e4e9] py-2 pr-3 pl-1 text-left"
      >
        <span className="w-full min-w-0">
          <span className="block pl-3 text-xs text-[#8b95a1]">
            {monthLabel(selected.date.slice(0, 7))}
          </span>
          <span className="flex">
            <Row game={selected} team={team} />
          </span>
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-[#8b95a1] ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="overflow-hidden rounded-xl border border-[#e1e4e9]">
          <div className="flex items-center justify-between border-b border-[#eceef1] px-1">
            {arrow(-1, "이전 달", ChevronLeft)}
            <b className="text-sm">{monthLabel(month)}</b>
            {arrow(1, "다음 달", ChevronRight)}
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {games
              .filter((g) => g.date.startsWith(month))
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((game) => (
                <li key={game.id}>
                  <button
                    type="button"
                    aria-pressed={game.id === value}
                    onClick={() => {
                      onChange(game.id);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer border-b border-[#eceef1] py-2 pr-3 pl-1 text-left ${
                      game.id === value ? "bg-[#eef0f3]" : ""
                    }`}
                  >
                    <Row game={game} team={team} />
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
