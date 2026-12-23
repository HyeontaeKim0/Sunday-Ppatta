import { beforeEach, describe, expect, it, vi } from "vitest";
import AfterLoginPage from "@/app/auth/after/page";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

class Redirected extends Error {
  constructor(public to: string) {
    super(`redirect:${to}`);
  }
}

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { update: vi.fn() } },
}));
// 실제 redirect처럼 호출한 곳의 실행을 멈추게 한다.
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Redirected(to);
  },
}));
const cookieValue = vi.hoisted(() => ({
  team: undefined as string | undefined,
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (cookieValue.team ? { value: cookieValue.team } : undefined),
  }),
}));

async function goesTo(next?: string) {
  try {
    await AfterLoginPage({ searchParams: Promise.resolve({ next }) });
  } catch (error) {
    if (error instanceof Redirected) return error.to;
    throw error;
  }
  throw new Error("이동하지 않았다");
}

const signedIn = (team: string | null) =>
  vi.mocked(auth).mockResolvedValue({ user: { id: "u1", team } } as never);

beforeEach(() => {
  vi.clearAllMocks();
  cookieValue.team = undefined;
});

describe("로그인 직후 이동 (/auth/after)", () => {
  it("로그인되지 않았으면 원래 화면으로 간다", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    expect(await goesTo("/board/12")).toBe("/board/12");
  });

  it("응원팀이 있으면 로그인하던 화면으로 돌아간다", async () => {
    signedIn("samsung");
    expect(await goesTo("/board/12")).toBe("/board/12");
  });

  it("로그인 전에 고른 팀(쿠키)이 있으면 계정에 저장하고 돌아간다", async () => {
    signedIn(null);
    cookieValue.team = "lg";
    expect(await goesTo("/board/12")).toBe("/board/12");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { team: "lg" },
    });
  });

  it("팀이 전혀 없으면 팀을 고른 뒤 원래 화면으로 돌아오게 보낸다", async () => {
    signedIn(null);
    expect(await goesTo("/board/12")).toBe(
      `/team?next=${encodeURIComponent("/board/12")}`,
    );
  });

  it("다른 사이트 주소는 받아들이지 않고 홈으로 바꾼다", async () => {
    signedIn(null);
    expect(await goesTo("//evil.example")).toBe(
      `/team?next=${encodeURIComponent("/home")}`,
    );
  });
});
