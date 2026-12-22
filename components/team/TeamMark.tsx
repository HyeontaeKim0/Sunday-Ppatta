import { findTeam } from "@/lib/utils/teams";

/** 팀 색 원 안에 팀 이름 약자를 넣은 표시. 캐릭터 그림 대신 쓴다. */
export default function TeamMark({
  team,
  size,
}: {
  team: string;
  size: number;
}) {
  const found = findTeam(team);
  if (!found) return null;

  const label = found.short;
  // 두 글자는 크게, 세 글자 이상은 조금 작게.
  const fontSize = Math.round(size * (label.length <= 2 ? 0.36 : 0.3));

  return (
    <span
      role="img"
      aria-label={found.name}
      style={{ width: size, height: size, fontSize, backgroundColor: found.color }}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold leading-none text-white"
    >
      {label}
    </span>
  );
}
