import { NextResponse } from "next/server";
import { fetchGames } from "@/lib/games/apiSports";
import { prisma } from "@/lib/prisma";

/**
 * Vercel Cron 전용 (vercel.json). 어제와 오늘의 KBO 결과를 저장한다.
 * 무료 요금제는 더 지난 날짜를 다시 받을 수 없다.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 401 });
  }
  const key = process.env.API_SPORTS_KEY;
  if (!key) {
    return NextResponse.json({ error: "API 키가 없습니다." }, { status: 500 });
  }

  const dates = [1, 0].map((ago) =>
    new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10),
  );

  try {
    const results = (
      await Promise.all(dates.map((date) => fetchGames(date, key)))
    ).flat();
    await prisma.$transaction(
      results.map(({ externalId, ...data }) =>
        prisma.gameResult.upsert({
          where: { externalId },
          create: { externalId, ...data },
          update: data,
        }),
      ),
    );
    return NextResponse.json({ dates, saved: results.length });
  } catch (error) {
    console.error("경기 결과를 받지 못했습니다.", error);
    return NextResponse.json(
      { error: "경기 결과를 받지 못했습니다." },
      { status: 502 },
    );
  }
}
