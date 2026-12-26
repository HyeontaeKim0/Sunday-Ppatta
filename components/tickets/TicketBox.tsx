"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Game } from "@/lib/games/games";
import {
  ticketResult,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "./format";
import TicketCard from "./TicketCard";
import TicketForm from "./TicketForm";
import styles from "./tickets.module.css";

type Opened = { id: string; motion: "open" | "print" } | null;

export default function TicketBox({
  tickets: saved,
  games,
  team,
  initialGameId,
}: {
  tickets: TicketData[];
  games: Game[];
  team: string;
  /** 캘린더에서 넘어온 경기 */
  initialGameId?: string;
}) {
  const router = useRouter();
  const [tickets, setTickets] = useState(saved);
  const initialTicket = saved.find((t) => t.gameId === initialGameId);
  const initialGame = games.find((g) => g.id === initialGameId);
  const [opened, setOpened] = useState<Opened>(
    initialTicket ? { id: initialTicket.id, motion: "open" } : null,
  );
  const [writing, setWriting] = useState(!initialTicket && !!initialGame);
  const [busy, setBusy] = useState(false);
  const [lifted, setLifted] = useState("");
  const [error, setError] = useState("");

  const current = tickets.find((t) => t.id === opened?.id);
  const count = { 승: 0, 무: 0, 패: 0 };
  for (const ticket of tickets) count[ticketResult(ticket)]++;
  const record = `${count.승}승 ${count.무 ? `${count.무}무 ` : ""}${count.패}패`;
  // 아직 티켓이 없는 경기만 고를 수 있다.
  const open = games.filter((g) => !tickets.some((t) => t.gameId === g.id));

  useEffect(() => {
    if (!current) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpened(null);
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [current]);

  // 들썩이는 모습이 보이도록 잠깐 뒤에 연다.
  const lift = (id: string) => {
    if (lifted) return;
    setLifted(id);
    setTimeout(() => {
      setOpened({ id, motion: "open" });
      setLifted("");
    }, 260);
  };

  const request = async (url: string, method: string, body?: unknown) => {
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json().catch(() => ({}));
      return { ok: response.ok, data };
    } catch {
      return { ok: false, data: {} as { error?: string } };
    }
  };

  const create = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    const { ok, data } = await request("/api/tickets", "POST", body);
    setBusy(false);
    if (!ok) return setError(data.error ?? "티켓을 만들지 못했어요.");

    const game = games.find((g) => g.id === body.gameId)!;
    const ticket: TicketData = {
      id: data.id,
      gameId: game.id,
      team,
      date: game.date,
      time: game.time,
      home: game.home,
      away: game.away,
      homeScore: game.homeScore ?? (body.homeScore as number),
      awayScore: game.awayScore ?? (body.awayScore as number),
      seat: String(body.seat).trim(),
      pitcher: String(body.pitcher).trim(),
      memo: String(body.memo).trim(),
      weather: String(body.weather),
    };
    setTickets((list) =>
      [ticket, ...list].sort((a, b) => b.date.localeCompare(a.date)),
    );
    setWriting(false);
    setOpened({ id: ticket.id, motion: "print" });
    router.refresh();
  };

  const changeWeather = async (id: string, weather: Weather) => {
    const before = tickets;
    setTickets((list) =>
      list.map((t) => (t.id === id ? { ...t, weather } : t)),
    );
    const { ok } = await request(`/api/tickets/${id}`, "PATCH", { weather });
    if (!ok) {
      setTickets(before);
      alert("날씨를 바꾸지 못했어요.");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("이 티켓을 지울까요? 되돌릴 수 없어요.")) return;
    const { ok } = await request(`/api/tickets/${id}`, "DELETE");
    if (!ok) return alert("티켓을 지우지 못했어요.");
    setOpened(null);
    setTickets((list) => list.filter((t) => t.id !== id));
    router.refresh();
  };

  if (writing && open.length > 0) {
    return (
      <TicketForm
        games={open}
        team={team}
        initialGameId={
          open.find((g) => g.id === initialGameId)?.id ?? open[0].id
        }
        busy={busy}
        error={error}
        onSubmit={create}
        onCancel={() => setWriting(false)}
      />
    );
  }

  return (
    <>
      {tickets.length > 0 ? (
        <>
          <p className="text-sm text-[#8b95a1]">
            내가 간 날 <b className="text-base text-[#111111]">{record}</b>
          </p>
          <ul className="pb-4">
            {tickets.map((ticket) => (
              <li key={ticket.id} className={styles.slot}>
                <button
                  type="button"
                  onClick={() => lift(ticket.id)}
                  className={`${styles.mini} ${lifted === ticket.id ? styles.lifted : ""}`}
                  style={
                    { "--c": findTeam(ticket.home)!.color } as CSSProperties
                  }
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-title text-xl">
                      {shortName(ticket.home)} {ticket.homeScore} :{" "}
                      {ticket.awayScore} {shortName(ticket.away)}
                    </span>
                    <span className="text-xs opacity-75">
                      {longDate(ticket.date).slice(5)}
                    </span>
                  </span>
                  <span className="text-xs opacity-75">
                    {getStadiumLabel(ticket.home as TeamCode, ticket.date)}
                  </span>
                  <Image
                    src={`/stadiums/${ticket.home}.png`}
                    alt=""
                    width={406}
                    height={245}
                    unoptimized
                    className={styles.miniArt}
                  />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-[#8b95a1]">
          직관 간 경기를 티켓으로 모아 보세요.
        </p>
      )}

      {open.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setError("");
            setWriting(true);
          }}
          className="h-13 cursor-pointer rounded-2xl bg-signature font-title text-base text-white transition-transform active:scale-95"
        >
          새 티켓 발권하기
        </button>
      )}

      {current && opened && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="티켓"
          className={`${styles.overlay} ${styles[opened.motion]}`}
          onClick={(e) => e.target === e.currentTarget && setOpened(null)}
        >
          {/* 처음 나타나는 움직임이 끝난 뒤에는 날씨를 바꿔도 다시 재생되지 않는다. */}
          <TicketCard
            key={current.id}
            ticket={current}
            record={record}
            onWeather={(weather) => changeWeather(current.id, weather)}
          />
          <p className="mt-4 text-xs text-white/55">
            누르면 뒤집혀요. 누른 채 움직이면 기울어져요.
          </p>
          <div className="mt-3 mb-auto flex gap-8 text-sm text-white/70">
            <button
              type="button"
              autoFocus
              onClick={() => setOpened(null)}
              className="cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => remove(current.id)}
              className="cursor-pointer"
            >
              삭제
            </button>
          </div>
        </div>
      )}
    </>
  );
}
