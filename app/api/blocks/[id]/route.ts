import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { unblock } from "@/lib/services/moderationService";

// DELETE /api/blocks/[id] — 차단 해제. id는 차단 기록의 id다.
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const removed = await unblock(session.user.id, id);
  if (!removed) {
    return NextResponse.json({ error: "차단 기록을 찾을 수 없어요." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
