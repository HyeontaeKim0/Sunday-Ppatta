import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { blockAuthorOf, listBlocks } from "@/lib/services/moderationService";
import { parseTarget } from "@/lib/validation/moderation";

// GET /api/blocks — 내가 차단한 사용자 목록(익명 이름만)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  return NextResponse.json({ blocks: await listBlocks(session.user.id) });
}

// POST /api/blocks — 글 또는 댓글의 작성자를 차단
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const target = parseTarget(await request.json().catch(() => null));
  if (!target.ok) {
    return NextResponse.json({ error: target.error }, { status: 400 });
  }

  try {
    const result = await blockAuthorOf({
      blockerId: session.user.id,
      target: target.value,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "차단하지 못했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
