import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import {
  getStadiumByTeam,
  getStadiumTeams,
  STADIUMS,
} from "@/lib/utils/stadiums";
import { findTeam, TEAM_COOKIE, teamStripes } from "@/lib/utils/teams";

export const metadata: Metadata = {
  title: "구장",
  description: "KBO 구장별 지도, 주변 맛집, 팬들이 남긴 구장 먹거리 후기.",
  alternates: { canonical: "/stadium" },
};

// 띠는 메인 색으로 그린다. SSG는 메인 빨강이 KIA와 겹쳐 서브 색(금색)을 쓴다.
const SUB_STRIPE = new Set(["ssg"]);

export default async function StadiumListPage() {
  const session = await auth();
  const team = findTeam(
    session?.user?.team ?? (await cookies()).get(TEAM_COOKIE)?.value,
  );
  const mine = team ? getStadiumByTeam(team.code) : undefined;
  // 응원팀의 홈구장을 맨 위에 둔다.
  const stadiums = [...STADIUMS].sort(
    (a, b) => Number(b.id === mine?.id) - Number(a.id === mine?.id),
  );

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-4 w-full max-w-3xl mx-auto px-4 py-5 md:py-10 md:px-6">
        <ul className="flex flex-col gap-2">
          {stadiums.map((stadium) => {
            const teams = getStadiumTeams(stadium);
            // 잠실은 두 팀의 색을 하나씩 쓴다.
            const [first, second] = teams.map((t) =>
              SUB_STRIPE.has(t.code) ? t.color2 : t.color,
            );
            // 잠실처럼 두 팀이 쓰는 구장은 응원팀 색 그림을 보여 준다.
            const art = teams.find((t) => t.code === team?.code) ?? teams[0];

            return (
              <li key={stadium.id}>
                <Link
                  href={`/stadium/${stadium.id}`}
                  style={{
                    backgroundImage: teamStripes(first, second ?? first),
                  }}
                  className="flex items-center gap-3 rounded-xl border border-[#e5e5e5] bg-white py-3 pl-4 pr-3 hover:border-signature"
                >
                  <Image
                    src={`/stadiums/${art.code}.png`}
                    alt=""
                    width={406}
                    height={245}
                    unoptimized
                    className="h-12 w-20 shrink-0 object-contain"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-bold">{stadium.name}</span>
                    <span className="flex items-center gap-2">
                      <span className="truncate text-xs text-[#737373]">
                        {teams.map((t) => t.name).join(" · ")}
                      </span>
                      {stadium.id === mine?.id && (
                        <span className="shrink-0 text-[11px] font-bold text-signature">
                          My Team
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-[#a3a3a3]"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
