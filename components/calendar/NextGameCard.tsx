import type { Game } from "@/lib/games/games";
import { findTeam, teamStripes, type TeamCode } from "@/lib/utils/teams";

/** 아주 어두운 색(검정·남색)은 옅게 섞으면 모두 회색으로 보여서 더 진하게 섞는다. */
function tintPercent(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 < 50 ? 26 : 14;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 응원팀의 다음 경기. 개막 전에는 개막전, 개막 뒤에는 다음 경기가 된다. */
export default function NextGameCard({
  teamCode,
  next,
}: {
  teamCode: TeamCode;
  next: { game: Game; daysLeft: number; isOpening: boolean } | null;
}) {
  if (!next) return null;

  const { game, daysLeft, isOpening } = next;
  const isHome = game.home === teamCode;
  const mine = findTeam(teamCode)!;
  const rival = findTeam(isHome ? game.away : game.home)!;
  const stadium = findTeam(game.home)!.stadium;
  const weekday = WEEKDAYS[new Date(`${game.date}T00:00:00Z`).getUTCDay()];
  const [, month, day] = game.date.split("-").map(Number);

  return (
    <section
      aria-label={isOpening ? "개막전" : "다음 경기"}
      // 팀 색을 흰색에 옅게 섞은 배경. 어두운 팀 색에서도 글자가 잘 읽힌다.
      style={{
        backgroundColor: `color-mix(in srgb, ${mine.color} ${tintPercent(mine.color)}%, white)`,
        // 왼쪽 두 줄 띠: 메인 컬러 + 서브 컬러. 붉은 계열 팀도 짝지은 색으로 구분된다.
        backgroundImage: teamStripes(mine.color, mine.color2),
      }}
      className="flex items-center justify-between gap-4 rounded-xl py-4 pl-6 pr-4 text-[#111111] mt-5"
    >
      <div className="flex shrink-0 items-baseline">
        {/* 이 글꼴은 숫자가 영문 대문자보다 작아 보여서, 숫자를 더 크게 둔다. */}
        <span
          style={{ color: mine.color }}
          className="font-title font-normal leading-none"
        >
          {daysLeft === 0 ? (
            <span className="text-4xl">D-DAY</span>
          ) : (
            <>
              <span className="text-4xl">D-</span>
              <span className="text-[50px]">{daysLeft}</span>
            </>
          )}
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-end gap-1 text-right">
        <span className="text-sm text-[#525252]">vs</span>
        <span className="font-title text-xl font-normal leading-tight">
          {rival.name}
        </span>
        <span className="text-sm text-[#525252]">
          {month}월 {day}일({weekday}) · {game.time && `${game.time} · `}
          {stadium} · {isHome ? "홈" : "원정"}
        </span>
      </div>
    </section>
  );
}
