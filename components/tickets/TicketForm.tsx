"use client";

import { useState, type FormEvent } from "react";
import type { Game } from "@/lib/games/games";
import { LIMITS, WEATHERS, type Weather } from "@/lib/tickets/ticket";
import { shortName } from "./format";
import GamePicker from "./GamePicker";

const fieldClassName =
  "w-full rounded-xl border border-[#e1e4e9] bg-white px-3 py-2.5 text-base";

/** 경기를 고르면 날짜·상대·구장은 정해진다. 점수가 없는 경기만 직접 넣는다. */
export default function TicketForm({
  games,
  team,
  initialGameId,
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  games: Game[];
  team: string;
  initialGameId: string;
  busy: boolean;
  error: string;
  onSubmit: (body: Record<string, unknown>) => void;
  onCancel: () => void;
}) {
  const [gameId, setGameId] = useState(initialGameId);
  const [weather, setWeather] = useState<Weather>("sun");
  const game = games.find((g) => g.id === gameId)!;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const score = (name: string) =>
      data.get(name) === null ? undefined : Number(data.get(name));
    onSubmit({
      gameId,
      weather,
      homeScore: score("homeScore"),
      awayScore: score("awayScore"),
      seat: data.get("seat"),
      pitcher: data.get("pitcher"),
      memo: data.get("memo"),
    });
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-2xl bg-white p-4"
    >
      <GamePicker
        games={games}
        team={team}
        value={gameId}
        onChange={setGameId}
      />

      {game.homeScore === null ? (
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["homeScore", game.home],
              ["awayScore", game.away],
            ] as const
          ).map(([name, code]) => (
            <label
              key={`${gameId}-${name}`}
              className="flex flex-col gap-1 text-xs text-[#8b95a1]"
            >
              {shortName(code)} 점수
              <input
                name={name}
                type="number"
                inputMode="numeric"
                min={0}
                max={99}
                required
                className={`${fieldClassName} text-[#111111]`}
              />
            </label>
          ))}
        </div>
      ) : (
        <p className="text-center font-title text-xl">
          {shortName(game.home)} {game.homeScore} : {game.awayScore}{" "}
          {shortName(game.away)}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <input
          name="seat"
          maxLength={LIMITS.seat}
          placeholder="좌석"
          aria-label="좌석"
          className={fieldClassName}
        />
        <input
          name="pitcher"
          maxLength={LIMITS.pitcher}
          placeholder="선발투수"
          aria-label="선발투수"
          className={fieldClassName}
        />
      </div>
      <textarea
        name="memo"
        maxLength={LIMITS.memo}
        rows={3}
        placeholder="그날의 기억"
        aria-label="메모"
        className={`${fieldClassName} resize-none`}
      />

      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(WEATHERS) as Weather[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === weather}
            onClick={() => setWeather(key)}
            className={`cursor-pointer rounded-xl border py-2.5 text-sm ${
              key === weather
                ? "border-signature font-bold text-signature"
                : "border-[#e1e4e9] text-[#8b95a1]"
            }`}
          >
            {WEATHERS[key]}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-[#d92d20]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="h-13 cursor-pointer rounded-2xl bg-signature font-title text-base text-white transition-transform active:scale-95 disabled:opacity-60"
      >
        {busy ? "발권 중" : "발권하기"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="cursor-pointer text-sm text-[#8b95a1]"
      >
        그만두기
      </button>
    </form>
  );
}
