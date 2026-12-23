import { auth } from "@/auth";

/** 관리자가 아니면 오류를 던진다. 관리자 서버 액션의 첫 줄에서 부른다. */
export async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("권한이 없습니다.");
  }
}
