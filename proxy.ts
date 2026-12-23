import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/** /admin 접근을 관리자에게만 허용한다. (Next 16에서 middleware의 새 이름) */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/admin")) {
    // HTTPS(배포)에서는 쿠키 이름이 "__Secure-" 접두사로 시작한다. 지정하지 않으면
    // 일반 이름만 찾아서 관리자도 항상 비로그인으로 판단된다.
    const token = await getToken({
      req,
      secret: process.env.AUTH_SECRET,
      secureCookie: req.nextUrl.protocol === "https:",
    });

    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/board", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
