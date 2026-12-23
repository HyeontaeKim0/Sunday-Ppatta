import { beforeEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/auth";
import { PATCH } from "@/app/api/board/[id]/comments/[commentId]/route";
import { prisma } from "@/lib/prisma";
import { updateBoardComment } from "@/lib/services/boardService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { boardComment: { findUnique: vi.fn() } },
}));
vi.mock("@/lib/services/boardService", () => ({
  deleteBoardComment: vi.fn(),
  updateBoardComment: vi.fn(),
}));

const patch = (body: unknown, postId = "post1") =>
  PATCH(
    new Request("http://localhost/api", {
      method: "PATCH",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    { params: Promise.resolve({ id: postId, commentId: "c1" }) },
  );

const row = (over: object = {}) =>
  vi.mocked(prisma.boardComment.findUnique).mockResolvedValue({
    authorId: "me",
    postId: "post1",
    deletedAt: null,
    ...over,
  } as never);

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(auth).mockResolvedValue({ user: { id: "me" } } as never);
  vi.mocked(updateBoardComment).mockResolvedValue(true);
  row();
});

describe("PATCH /api/board/[id]/comments/[commentId]", () => {
  it("로그인하지 않았으면 401", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    expect((await patch({ content: "내용" })).status).toBe(401);
  });

  it.each([
    ["빈 내용", { content: "  " }],
    ["문자열이 아닌 내용", { content: 1 }],
    ["501자", { content: "a".repeat(501) }],
    ["깨진 JSON", "{"],
  ])("%s → 400", async (_n, body) => {
    expect((await patch(body)).status).toBe(400);
    expect(updateBoardComment).not.toHaveBeenCalled();
  });

  it("없는 댓글 404", async () => {
    vi.mocked(prisma.boardComment.findUnique).mockResolvedValue(null);
    expect((await patch({ content: "내용" })).status).toBe(404);
  });

  it("다른 글의 댓글이면 404", async () => {
    expect((await patch({ content: "내용" }, "other")).status).toBe(404);
  });

  it("삭제된 댓글이면 404", async () => {
    row({ deletedAt: new Date() });
    expect((await patch({ content: "내용" })).status).toBe(404);
  });

  it("남의 댓글이면 403이고 고치지 않는다", async () => {
    row({ authorId: "someone-else" });
    expect((await patch({ content: "내용" })).status).toBe(403);
    expect(updateBoardComment).not.toHaveBeenCalled();
  });

  it("내 댓글은 다듬은 내용으로 고치고 내용만 돌려준다", async () => {
    const res = await patch({ content: " 새 내용 " });

    expect(res.status).toBe(200);
    expect(updateBoardComment).toHaveBeenCalledWith("c1", "새 내용");
    expect(await res.json()).toEqual({ content: "새 내용" });
  });
});
