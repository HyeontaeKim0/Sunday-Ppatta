import Link from "next/link";
import ProfileAvatar from "@/components/team/ProfileAvatar";
import type { Role } from "@prisma/client";
import { getDisplayName, OPERATOR_NAME } from "@/lib/utils/anonymousName";
import { findTeam } from "@/lib/utils/teams";

type ProfileInfoProps = {
  userId: string;
  email: string | null | undefined;
  role?: Role;
  team?: string | null;
};

export default function Info({ userId, email, role, team }: ProfileInfoProps) {
  // 관리자 계정은 마이페이지에서 운영자로 보인다(글을 쓸 때의 표시와는 별개).
  const isOperator = role === "ADMIN";
  const displayName = isOperator
    ? OPERATOR_NAME
    : getDisplayName({ userId, role, team });

  return (
    <section className="flex flex-col gap-4 rounded-lg bg-white border border-neutral-200 shadow-sm px-6 py-6 w-full">
      <h2 className="text-sm font-semibold text-[#737373]">내 정보</h2>
      <div className="flex items-center gap-4">
        <ProfileAvatar
          team={team}
          size={64}
          isOperator={isOperator}
        />
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-lg font-bold text-[#111111]">
            {displayName}
          </span>
          <span className="text-sm text-[#737373] truncate">
            {email ?? "이메일 정보 없음"}
          </span>
          <span className="text-sm text-[#333333]">
            응원팀 : {findTeam(team)?.name ?? "미선택"} ·{" "}
            <Link href="/team?next=/profile" className="underline">
              {team ? "변경" : "선택"}
            </Link>
          </span>
        </div>
      </div>
    </section>
  );
}
