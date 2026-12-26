"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  ticketResult,
  WEATHERS,
  type TicketData,
  type Weather,
} from "@/lib/tickets/ticket";
import { getStadiumLabel } from "@/lib/utils/stadiums";
import { findTeam, type TeamCode } from "@/lib/utils/teams";
import { longDate, shortName } from "./format";
import styles from "./tickets.module.css";

function Sky({ weather }: { weather: string }) {
  if (weather === "sun") return <i className={styles.sun} />;
  if (weather === "cloud") {
    return (
      <>
        <i className={styles.cloud} style={{ left: 6, top: 52 }} />
        <i
          className={styles.cloud}
          style={{ right: 52, top: 96, animationDelay: "-3s" }}
        />
      </>
    );
  }
  return Array.from({ length: 34 }, (_, i) => (
    <i
      key={i}
      className={styles.drop}
      style={{
        left: `${(i * 47) % 112}%`,
        animationDelay: `-${((i * 0.137) % 0.8).toFixed(2)}s`,
      }}
    />
  ));
}

/** 앞뒤로 뒤집히고, 누른 채 움직이면 기울어지는 티켓. */
export default function TicketCard({
  ticket,
  record,
  onWeather,
}: {
  ticket: TicketData;
  record: string;
  onWeather: (weather: Weather) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const tilt = useRef<HTMLDivElement>(null);
  const start = useRef<[number, number] | null>(null);
  const moved = useRef(false);

  const result = ticketResult(ticket);
  const stadium = getStadiumLabel(ticket.home as TeamCode, ticket.date);
  const color = { "--c": findTeam(ticket.team)!.color } as CSSProperties;
  const teams = [
    { code: ticket.home, score: ticket.homeScore, other: ticket.awayScore },
    { code: ticket.away, score: ticket.awayScore, other: ticket.homeScore },
  ];

  const release = () => {
    start.current = null;
    tilt.current?.classList.remove(styles.dragging);
    if (tilt.current) tilt.current.style.transform = "";
  };

  const move = (x: number, y: number) => {
    const el = tilt.current;
    if (!start.current || !el) return;
    if (Math.hypot(x - start.current[0], y - start.current[1]) > 6) {
      moved.current = true;
    }
    if (!moved.current) return;
    const box = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (x - box.left) / box.width));
    const py = Math.min(1, Math.max(0, (y - box.top) / box.height));
    el.classList.add(styles.dragging);
    el.style.transform = `rotateY(${(px - 0.5) * 28}deg) rotateX(${(0.5 - py) * 22}deg)`;
    // 뒷면은 좌우가 뒤집혀 있다.
    el.style.setProperty("--x", `${(flipped ? 1 - px : px) * 100}%`);
    el.style.setProperty("--y", `${py * 100}%`);
  };

  return (
    <div className={styles.wrap} style={color}>
      <div ref={tilt} className={styles.tilt}>
        <div
          role="button"
          tabIndex={0}
          aria-label="티켓 뒤집기"
          className={`${styles.card} ${flipped ? styles.flipped : ""}`}
          onPointerDown={(e) => {
            // 날씨 버튼을 누를 때는 카드가 포인터를 가져가지 않는다.
            if ((e.target as HTMLElement).closest("button")) return;
            start.current = [e.clientX, e.clientY];
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => move(e.clientX, e.clientY)}
          onPointerUp={() => {
            if (start.current && !moved.current) setFlipped((v) => !v);
            release();
          }}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if (e.target === e.currentTarget && e.key === "Enter") {
              setFlipped((v) => !v);
            }
          }}
        >
          <div className={`${styles.face} ${styles.front}`}>
            <div className={styles.body}>
              <div className={styles.head}>
                <div className={styles.sky}>
                  <Sky weather={ticket.weather} />
                </div>
                <p className="text-xs opacity-80">
                  {longDate(ticket.date)} {ticket.time} ·{" "}
                  {WEATHERS[ticket.weather as Weather]}
                </p>
                <Image
                  src={`/stadiums/${ticket.home}.png`}
                  alt=""
                  width={406}
                  height={245}
                  unoptimized
                  className="mx-auto mt-1.5 h-auto w-[205px]"
                />
              </div>
              <div className="mt-5 flex items-center justify-center gap-4">
                {teams.map((side, i) => (
                  <div key={side.code} className="contents">
                    {i === 1 && (
                      <span className="font-title text-3xl text-[#c3c9d1]">
                        :
                      </span>
                    )}
                    <div className="w-[72px] text-center">
                      <strong
                        className={`block font-title text-[56px] font-normal leading-none ${
                          side.score < side.other ? "text-[#c3c9d1]" : ""
                        }`}
                      >
                        {side.score}
                      </strong>
                      <span className="text-[13px] text-[#8b95a1]">
                        {shortName(side.code)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 px-20 text-center text-[13px] text-[#525a66]">
                {stadium}
              </p>
              <div className={`${styles.stamp} font-title text-2xl`}>
                {result}
              </div>
            </div>
            <div className={styles.stub}>
              <div className="min-w-0">
                <small className="block text-[11px] text-[#8b95a1]">좌석</small>
                <b className="block truncate font-title text-lg font-normal">
                  {ticket.seat || "-"}
                </b>
              </div>
              <div className={styles.bars} />
            </div>
            <div className={styles.shine} />
          </div>

          <div className={`${styles.face} ${styles.back}`} inert={!flipped}>
            <div className={`${styles.body} px-6 py-7`}>
              <h2 className="font-title text-xl text-(--c)">그날의 기록</h2>
              <dl className="mt-5 grid grid-cols-[64px_1fr] gap-y-4 text-sm">
                <dt className="text-[#8b95a1]">경기</dt>
                <dd>
                  {shortName(ticket.home)} vs {shortName(ticket.away)}
                </dd>
                <dt className="text-[#8b95a1]">구장</dt>
                <dd>{stadium}</dd>
                <dt className="text-[#8b95a1]">선발</dt>
                <dd>{ticket.pitcher || "-"}</dd>
                <dt className="text-[#8b95a1]">날씨</dt>
                <dd className="flex gap-1.5">
                  {(Object.keys(WEATHERS) as Weather[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={key === ticket.weather}
                      onClick={() => onWeather(key)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs ${
                        key === ticket.weather
                          ? "border-(--c) font-bold text-(--c)"
                          : "border-[#e1e4e9] text-[#8b95a1]"
                      }`}
                    >
                      {WEATHERS[key]}
                    </button>
                  ))}
                </dd>
              </dl>
              <p className="mt-5 max-h-24 overflow-hidden whitespace-pre-wrap break-words border-t border-[#eceef1] pt-4 text-sm leading-6">
                {ticket.memo}
              </p>
            </div>
            <div className={styles.stub}>
              <div>
                <small className="block text-[11px] text-[#8b95a1]">
                  내 직관
                </small>
                <b className="font-title text-lg font-normal">{record}</b>
              </div>
              <div className={styles.bars} />
            </div>
            <div className={styles.shine} />
          </div>
        </div>
      </div>
    </div>
  );
}
