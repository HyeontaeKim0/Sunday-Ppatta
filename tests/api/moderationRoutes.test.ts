import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as report } from "@/app/api/reports/route";
import { GET as listMine, POST as block } from "@/app/api/blocks/route";
import { DELETE as unblockRoute } from "@/app/api/blocks/[id]/route";
import { auth } from "@/auth";
import {
  blockAuthorOf,
  createReport,
  listBlocks,
  unblock,
} from "@/lib/services/moderationService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/services/moderationService", () => ({
  createReport: vi.fn(),
  blockAuthorOf: vi.fn(),
  listBlocks: vi.fn(),
  unblock: vi.fn(),
}));

const json = (body: unknown) =>
  new Request("http://localhost/api", { method: "POST", body: JSON.stringify(body) });
const asUser = () => vi.mocked(auth).mockResolvedValue({ user: { id: "me" } } as never);

beforeEach(() => {
  vi.clearAllMocks();
  asUser();
  vi.mocked(createReport).mockResolvedValue({ ok: true });
  vi.mocked(blockAuthorOf).mockResolvedValue({ ok: true });
});

describe("POST /api/reports", () => {
  it("로그인하지 않았으면 401이다", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);

    expect((await report(json({ postId: "p1", reason: "spam" }))).status).toBe(401);
    expect(createReport).not.toHaveBeenCalled();
  });

  it("사유가 없거나 대상이 잘못되면 400이다", async () => {
    expect((await report(json({ postId: "p1" }))).status).toBe(400);
    expect((await report(json({ reason: "spam" }))).status).toBe(400);
    expect((await report(new Request("http://localhost/api", { method: "POST", body: "not json" }))).status).toBe(400);
  });

  it("신고를 접수한다(신고자는 세션에서 가져온다)", async () => {
    const response = await report(
      json({ postId: "p1", reason: "abuse", detail: "욕설", reporterId: "forged" }),
    );

    expect(response.status).toBe(200);
    expect(createReport).toHaveBeenCalledWith({
      reporterId: "me",
      target: { postId: "p1" },
      reason: "abuse",
      detail: "욕설",
    });
  });

  it("서비스가 거절하면 그 상태 코드를 그대로 돌려준다", async () => {
    vi.mocked(createReport).mockResolvedValue({ ok: false, status: 404, error: "이미 삭제된 글이에요." });

    expect((await report(json({ postId: "p1", reason: "spam" }))).status).toBe(404);
  });
});

describe("차단 API", () => {
  it("로그인하지 않았으면 모두 401이다", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);

    expect((await block(json({ postId: "p1" }))).status).toBe(401);
    expect((await listMine()).status).toBe(401);
    expect(
      (await unblockRoute(new Request("http://localhost"), { params: Promise.resolve({ id: "b1" }) })).status,
    ).toBe(401);
  });

  it("글 id로 차단하고, 차단자는 세션에서 가져온다", async () => {
    const response = await block(json({ commentId: "c1", blockerId: "forged" }));

    expect(response.status).toBe(200);
    expect(blockAuthorOf).toHaveBeenCalledWith({ blockerId: "me", target: { commentId: "c1" } });
  });

  it("대상이 없으면 400이다", async () => {
    expect((await block(json({}))).status).toBe(400);
  });

  it("목록 응답에는 계정 id가 없다", async () => {
    vi.mocked(listBlocks).mockResolvedValue([
      { id: "b1", createdAt: new Date(), displayName: "지나가는 사자 1234" },
    ]);

    const body = await (await listMine()).json();

    expect(body.blocks[0]).toMatchObject({ id: "b1", displayName: "지나가는 사자 1234" });
  });

  it("차단 해제: 내 기록이면 200, 아니면 404다", async () => {
    const call = () =>
      unblockRoute(new Request("http://localhost"), { params: Promise.resolve({ id: "b1" }) });

    vi.mocked(unblock).mockResolvedValue(true);
    expect((await call()).status).toBe(200);
    expect(unblock).toHaveBeenCalledWith("me", "b1");

    vi.mocked(unblock).mockResolvedValue(false);
    expect((await call()).status).toBe(404);
  });
});
