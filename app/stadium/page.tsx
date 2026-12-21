import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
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
        <div className="flex flex-col gap-1">
          <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
            구장
          </h1>
          <p className="text-sm text-[#737373]">
            지도와 주변 맛집, 팬들이 남긴 먹거리 후기
          </p>
        </div>
        <ul className="flex flex-col gap-2">
          {stadiums.map((stadium) => {
            const teams = getStadiumTeams(stadium);
            // 캘린더의 D-day 카드와 같은 두 줄 띠. 잠실은 두 팀의 색을 하나씩 쓴다.
            const [first, second] =
              teams.length > 1
                ? [teams[0].color, teams[1].color]
                : [teams[0].color, teams[0].color2];

            return (
            <li key={stadium.id}>
              <Link
                href={`/stadium/${stadium.id}`}
                style={{ backgroundImage: teamStripes(first, second) }}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e5e5] bg-white py-4 pl-6 pr-4 hover:border-signature"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-base font-bold">{stadium.name}</span>
                  <span className="truncate text-xs text-[#737373]">
                    {teams
                      .map((t) => t.name)
                      .join(" · ")}
                  </span>
                </span>
                {stadium.id === mine?.id && (
                  <span className="shrink-0 rounded-sm bg-signature px-2 py-0.5 text-[11px] font-bold text-white">
                    내 팀 홈구장
                  </span>
                )}
              </Link>
            </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
