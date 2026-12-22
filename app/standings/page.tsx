import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import HomeSwitch from "@/components/navBar/HomeSwitch";
import StandingsTable from "@/components/standings/StandingsTable";
import {
  getStandings,
  KOREAN_SERIES_CHAMPION,
  OPENING_DAY_2027,
  parseYear,
  STANDING_YEARS,
} from "@/lib/standings/standings";
import { STANDINGS_ATTRIBUTION } from "@/lib/standings/source";
import { findTeam, TEAM_COOKIE } from "@/lib/utils/teams";

export const metadata: Metadata = {
  title: "순위",
  alternates: { canonical: "/standings" },
};

function formatDate(iso: string) {
  const kst = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return `${kst.getUTCMonth() + 1}월 ${kst.getUTCDate()}일`;
}

export default async function StandingsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const year = parseYear((await searchParams).year);
  const session = await auth();
  const team = findTeam(
    session?.user?.team ?? (await cookies()).get(TEAM_COOKIE)?.value,
  );
  const result = await getStandings(year);

  const index = STANDING_YEARS.indexOf(year);
  const prev = STANDING_YEARS[index - 1];
  const next = STANDING_YEARS[index + 1];
  const arrow = "flex h-9 w-9 items-center justify-center rounded-full";
  const arrowOn = `${arrow} text-[#191f28] hover:bg-[#e8eaee]`;
  const arrowOff = `${arrow} text-[#c9cdd3]`;

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-4 w-full max-w-3xl mx-auto px-4 py-5 md:py-10 md:px-6">
        <HomeSwitch current="/standings" className="hidden w-60 md:flex" />

        <div className="flex items-center justify-between">
          <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
            {year} KBO 순위
          </h1>
          <div className="flex items-center">
            {prev ? (
              <Link
                href={`/standings?year=${prev}`}
                aria-label={`${prev}년 순위`}
                className={arrowOn}
              >
                <ChevronLeft size={20} />
              </Link>
            ) : (
              <span className={arrowOff}>
                <ChevronLeft size={20} />
              </span>
            )}
            {next ? (
              <Link
                href={`/standings?year=${next}`}
                aria-label={`${next}년 순위`}
                className={arrowOn}
              >
                <ChevronRight size={20} />
              </Link>
            ) : (
              <span className={arrowOff}>
                <ChevronRight size={20} />
              </span>
            )}
          </div>
        </div>

        {result.status === "ok" ? (
          <>
            <StandingsTable
              rows={result.rows}
              myTeam={team?.code}
              champion={KOREAN_SERIES_CHAMPION[year]}
            />
            <p className="text-xs text-[#6b7684]">
              {result.updatedAt
                ? `${formatDate(result.updatedAt)} 기준 · `
                : `${year} 정규시즌 최종 · `}
              <a
                href={STANDINGS_ATTRIBUTION.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {STANDINGS_ATTRIBUTION.text}
              </a>
            </p>
            {KOREAN_SERIES_CHAMPION[year] && (
              <p className="text-xs text-[#6b7684]">
                왕관은 {year} 한국시리즈 우승팀이에요. 순위는 정규시즌 기록
                순서예요.
              </p>
            )}
          </>
        ) : result.status === "before-season" ? (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-[#e8eaee] bg-white px-4 py-14 text-center">
            <p className="text-base font-bold">아직 개막 전이에요</p>
            <p className="text-sm text-[#6b7684]">
              {OPENING_DAY_2027}에 개막하면 순위가 표시돼요.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-[#e8eaee] bg-white px-4 py-14 text-center">
            <p className="text-base font-bold">순위를 불러오지 못했어요</p>
            <p className="text-sm text-[#6b7684]">
              잠시 후 다시 확인해 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
