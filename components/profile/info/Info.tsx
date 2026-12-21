import Link from "next/link";
import ProfileAvatar from "@/components/team/ProfileAvatar";
import type { Role } from "@prisma/client";
import { getDisplayName } from "@/lib/utils/anonymousName";
import { findTeam } from "@/lib/utils/teams";

type ProfileInfoProps = {
  userId: string;
  email: string | null | undefined;
  role?: Role;
  team?: string | null;
};

export default function Info({ userId, email, role, team }: ProfileInfoProps) {
  const displayName = getDisplayName({ userId, role, team });

  return (
    <section className="flex flex-col gap-4 rounded-lg bg-white border border-neutral-200 shadow-sm px-6 py-6 w-full">
      <h2 className="text-sm font-semibold text-[#737373]">내 정보</h2>
      <div className="flex items-center gap-4">
        <ProfileAvatar team={team} size={64} />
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
