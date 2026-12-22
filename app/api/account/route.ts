import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { deleteAccount } from "@/lib/services/accountService";
import { TEAM_COOKIE } from "@/lib/utils/teams";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";

// DELETE /api/account — 로그인한 본인의 계정을 탈퇴시킨다.
export async function DELETE() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 관리자 계정이 지워지면 공지·자동 글과 관리 화면을 잃는다. 실수로 누르는 것을 막는다.
  if (session.user.role === "ADMIN") {
    return NextResponse.json(
      { error: "관리자 계정은 직접 탈퇴할 수 없어요." },
      { status: 403 },
    );
  }

  let images: string[];
  try {
    images = await deleteAccount(session.user.id);
  } catch {
    return NextResponse.json(
      { error: "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }

  // 계정은 이미 지워졌다. 사진 삭제가 실패해도 탈퇴는 성공으로 처리하고 기록만 남긴다.
  try {
    await deleteBoardImages(images);
  } catch (error) {
    console.error("탈퇴 후 사진 삭제 실패", error);
  }

  // 탈퇴하면 처음 상태로 돌아가도록 응원팀 쿠키도 지운다.
  const response = NextResponse.json({ success: true });
  response.cookies.delete(TEAM_COOKIE);
  return response;
}
