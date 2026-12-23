import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { findTeam, TEAM_COOKIE } from "@/lib/utils/teams";
import { safeNextPath } from "@/lib/utils/safeRedirect";

export const metadata: Metadata = { robots: { index: false } };

/**
 * 로그인 직후에 거치는 길목. 화면은 없고 곧바로 다른 곳으로 보낸다.
 *  - 응원팀이 있으면 로그인하던 화면으로 돌아간다.
 *  - 로그인 전에 팀을 골라 두었으면(쿠키) 그 팀을 계정에 저장하고 돌아간다.
 *  - 팀이 없으면(새로 가입) 팀을 고르게 한 뒤, 로그인하던 화면으로 돌려보낸다.
 */
export default async function AfterLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const destination = safeNextPath(next);
  const session = await auth();

  if (!session?.user?.id) redirect(destination);

  if (session.user.team) redirect(destination);

  const chosen = findTeam((await cookies()).get(TEAM_COOKIE)?.value);
  if (chosen) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { team: chosen.code },
    });
    redirect(destination);
  }

  redirect(`/team?next=${encodeURIComponent(destination)}`);
}
