import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { encode } from "next-auth/jwt";
import { proxy } from "@/proxy";

const SECRET = "test-secret-test-secret-test-secret";

async function request(url: string, role: string, cookieName: string) {
  const token = await encode({
    token: { id: "u1", role },
    secret: SECRET,
    salt: cookieName,
  });
  return proxy(
    new NextRequest(url, { headers: { cookie: `${cookieName}=${token}` } }),
  );
}

describe("/admin 접근 제한", () => {
  process.env.AUTH_SECRET = SECRET;

  it("HTTPS(배포)에서 관리자는 통과한다", async () => {
    const res = await request(
      "https://example.com/admin/users",
      "ADMIN",
      "__Secure-authjs.session-token",
    );

    expect(res.headers.get("location")).toBeNull();
  });

  it("HTTP(로컬)에서 관리자는 통과한다", async () => {
    const res = await request(
      "http://localhost:3000/admin/users",
      "ADMIN",
      "authjs.session-token",
    );

    expect(res.headers.get("location")).toBeNull();
  });

  it("일반 사용자는 /board로 보낸다", async () => {
    const res = await request(
      "https://example.com/admin/users",
      "USER",
      "__Secure-authjs.session-token",
    );

    expect(res.headers.get("location")).toBe("https://example.com/board");
  });

  it("로그인하지 않았으면 /board로 보낸다", async () => {
    const res = await proxy(
      new NextRequest("https://example.com/admin/users"),
    );

    expect(res.headers.get("location")).toBe("https://example.com/board");
  });
});
