import Image from "next/image";
import { findTeam } from "@/lib/utils/teams";

const STATE = { 승: "win", 무: "tie", 패: "lose", 예정: "idle" } as const;

/**
 * 경기 결과(승·무·패)나 예정 상태에 맞는 팀 캐릭터. 시트 칸을 잘라낸 그림을 그대로 쓴다.
 * 높이는 고정이고, 좁으면 비율을 지키며 줄어든다(아래 기준). 그림은 public/characters/{팀코드}-{win|tie|lose|idle}.png
 */
export default function TeamCharacter({
  team,
  result,
}: {
  team: string;
  result: keyof typeof STATE;
}) {
  const found = findTeam(team);
  if (!found) return null;

  return (
    <Image
      src={`/characters/${found.code}-${STATE[result]}.png`}
      alt={result === "예정" ? found.name : `${found.name} ${result}`}
      width={254}
      height={121}
      unoptimized
      className="h-16 w-auto max-w-full object-contain object-bottom"
    />
  );
}
