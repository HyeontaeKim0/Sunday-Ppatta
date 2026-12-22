import Image from "next/image";
import DefaultImg from "@/assets/login/DefaultImg.png";
import OperatorImg from "@/assets/logo/Ppatta.png";
import { TEAM_IMAGES } from "@/components/team/teamImages";
import { findTeam } from "@/lib/utils/teams";

/**
 * 응원팀 캐릭터를 프로필 이미지로 보여준다. 팀 정보가 없으면 기본 이미지.
 * 운영자(공지·자동 글)는 팀과 상관없이 로고 캐릭터를 쓴다.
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
      <Image
        src={OperatorImg}
        alt="운영자"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="shrink-0 object-contain"
      />
    );
  }

  return (
    <Image
      src={code ? TEAM_IMAGES[code] : DefaultImg}
      alt="프로필"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      // 캐릭터는 원으로 자르면 모자가 잘리므로 전체를 보여준다.
      className={`shrink-0 ${code ? "object-contain" : "rounded-full"}`}
    />
  );
}
