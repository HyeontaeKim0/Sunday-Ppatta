import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createReport } from "@/lib/services/moderationService";
import { parseReport } from "@/lib/validation/moderation";

// POST /api/reports — 글 또는 댓글 신고
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const parsed = parseReport(await request.json().catch(() => null));
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const result = await createReport({
      reporterId: session.user.id,
      ...parsed.value,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "신고를 접수하지 못했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
