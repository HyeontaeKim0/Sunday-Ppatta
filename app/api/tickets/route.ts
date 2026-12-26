import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { GAMES } from "@/lib/games/games";
import { mergeResults } from "@/lib/games/merge";
import { getStoredResults } from "@/lib/games/results";
import { prisma } from "@/lib/prisma";
import { buildTicket } from "@/lib/tickets/ticket";
import { getTodayKST } from "@/lib/utils/kstDate";

// POST /api/tickets — 직관 티켓 만들기
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }
  if (!session.user.team) {
    return NextResponse.json(
      { error: "응원팀을 먼저 골라 주세요." },
      { status: 400 },
    );
  }

  const ticket = buildTicket(
    await request.json().catch(() => null),
    mergeResults(GAMES, await getStoredResults()),
    session.user.team,
    getTodayKST().toISOString().slice(0, 10),
  );
  if (!ticket.ok) {
    return NextResponse.json({ error: ticket.error }, { status: 400 });
  }

  try {
    const { id } = await prisma.ticket.create({
      data: { ...ticket.value, userId: session.user.id },
      select: { id: true },
    });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "이 경기의 티켓은 이미 있어요." },
        { status: 409 },
      );
    }
    console.error("티켓을 만들지 못했습니다.", error);
    return NextResponse.json(
      { error: "티켓을 만들지 못했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
