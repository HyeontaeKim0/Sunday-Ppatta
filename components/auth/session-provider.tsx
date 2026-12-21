"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";

export function AuthSessionProvider({
  session,
  children,
}: {
  /** 서버에서 읽은 로그인 정보. 비로그인은 null. */
  session: Session | null;
  children: React.ReactNode;
}) {
  // 처음부터 넘겨야 브라우저가 다시 확인하는 동안 "시작하기"가 잠깐 뜨지 않는다.
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
