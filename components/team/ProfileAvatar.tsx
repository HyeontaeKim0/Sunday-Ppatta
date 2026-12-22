import TeamMark from "@/components/team/TeamMark";
import { findTeam } from "@/lib/utils/teams";

/**
 * 응원팀 색 원에 팀 약자를 보여준다. 팀 정보가 없으면 회색 원.
 * 운영자(공지·자동 글)는 팀과 상관없이 초록 원에 P.
 */
export default function ProfileAvatar({
  team,
  size,
  isOperator = false,
}: {
  team?: string | null;
  size: number;
  isOperator?: boolean;
}) {
  const code = findTeam(team)?.code;

  if (isOperator) {
    return (
      <span
        role="img"
        aria-label="운영자"
        style={{ width: size, height: size, fontSize: Math.round(size * 0.46) }}
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-signature font-title leading-none text-white"
      >
        P
      </span>
    );
  }

  if (code) return <TeamMark team={code} size={size} />;

  return (
    <span
      role="img"
      aria-label="프로필"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#d1d5db] font-bold leading-none text-white"
    >
      팬
    </span>
  );
}
