import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isWeather } from "@/lib/tickets/ticket";

type Context = { params: Promise<{ id: string }> };

const unauthorized = () =>
  NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
const notFound = () =>
  NextResponse.json({ error: "티켓이 없어요." }, { status: 404 });

// PATCH /api/tickets/[id] — 날씨 바꾸기
export async function PATCH(request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!isWeather(body?.weather)) {
    return NextResponse.json({ error: "날씨를 골라 주세요." }, { status: 400 });
  }
  // 본인 티켓만 바뀌도록 조건에 userId를 함께 건다.
  const { count } = await prisma.ticket.updateMany({
    where: { id: (await params).id, userId: session.user.id },
    data: { weather: body.weather },
  });
  return count ? NextResponse.json({ success: true }) : notFound();
}

// DELETE /api/tickets/[id]
export async function DELETE(_request: Request, { params }: Context) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const { count } = await prisma.ticket.deleteMany({
    where: { id: (await params).id, userId: session.user.id },
  });
  return count ? NextResponse.json({ success: true }) : notFound();
}
