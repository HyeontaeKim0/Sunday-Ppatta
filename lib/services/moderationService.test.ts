import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  boardPost: { findUnique: vi.fn() },
  boardComment: { findUnique: vi.fn() },
  report: { create: vi.fn() },
  userBlock: { create: vi.fn(), findMany: vi.fn(), deleteMany: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));

import {
  blockAuthorOf,
  createReport,
  getBlockedUserIds,
  listBlocks,
  unblock,
} from "./moderationService";

const duplicate = () =>
  new Prisma.PrismaClientKnownRequestError("dup", {
    code: "P2002",
    clientVersion: "test",
  });

/** DB가 돌려주는 글·댓글의 작성자 정보. 기본은 일반 이용자. */
const found = (authorId: string, role = "USER", authorTeam: string | null = "samsung") => ({
  authorId,
  authorTeam,
  author: { role },
});

beforeEach(() => {
  vi.clearAllMocks();
  db.boardPost.findUnique.mockResolvedValue(found("author"));
  db.boardComment.findUnique.mockResolvedValue(found("author"));
});

describe("createReport", () => {
  const base = { reporterId: "me", reason: "spam" as const, detail: null };

  it("글 신고를 저장한다", async () => {
    await expect(createReport({ ...base, target: { postId: "p1" } })).resolves.toEqual({ ok: true });

    expect(db.report.create).toHaveBeenCalledWith({
      data: { reporterId: "me", postId: "p1", commentId: undefined, reason: "spam", detail: null },
    });
  });

  it("댓글 신고도 저장한다", async () => {
    await createReport({ ...base, target: { commentId: "c1" } });

    expect(db.report.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ commentId: "c1" }) }),
    );
  });

  it("없는 글이면 404다", async () => {
    db.boardPost.findUnique.mockResolvedValue(null);

    await expect(createReport({ ...base, target: { postId: "gone" } })).resolves.toMatchObject({
      ok: false,
      status: 404,
    });
    expect(db.report.create).not.toHaveBeenCalled();
  });

  it("내가 쓴 글은 신고할 수 없다", async () => {
    db.boardPost.findUnique.mockResolvedValue(found("me"));

    await expect(createReport({ ...base, target: { postId: "p1" } })).resolves.toMatchObject({
      ok: false,
      status: 400,
    });
    expect(db.report.create).not.toHaveBeenCalled();
  });

  it("공지·자동 글(팀 없는 관리자 글)은 신고할 수 없다", async () => {
    db.boardPost.findUnique.mockResolvedValue(found("admin", "ADMIN", null));

    await expect(createReport({ ...base, target: { postId: "p1" } })).resolves.toMatchObject({
      ok: false,
      status: 400,
    });
    expect(db.report.create).not.toHaveBeenCalled();
  });

  it("팀을 달고 쓴 관리자 글은 일반 팬 글처럼 신고할 수 있다", async () => {
    db.boardPost.findUnique.mockResolvedValue(found("admin", "ADMIN", "samsung"));

    await expect(createReport({ ...base, target: { postId: "p1" } })).resolves.toEqual({ ok: true });
  });

  it("같은 글을 다시 신고하면 오류 없이 접수된 것으로 본다", async () => {
    db.report.create.mockRejectedValue(duplicate());

    await expect(createReport({ ...base, target: { postId: "p1" } })).resolves.toEqual({ ok: true });
  });

  it("그 밖의 DB 오류는 그대로 던진다", async () => {
    db.report.create.mockRejectedValue(new Error("db down"));

    await expect(createReport({ ...base, target: { postId: "p1" } })).rejects.toThrow("db down");
  });
});

describe("blockAuthorOf", () => {
  it("글 작성자를 차단한다(작성자 id는 서버에서 찾는다)", async () => {
    await expect(blockAuthorOf({ blockerId: "me", target: { postId: "p1" } })).resolves.toEqual({ ok: true });

    expect(db.userBlock.create).toHaveBeenCalledWith({
      data: { blockerId: "me", blockedId: "author" },
    });
  });

  it("댓글 작성자도 차단한다", async () => {
    await blockAuthorOf({ blockerId: "me", target: { commentId: "c1" } });

    expect(db.userBlock.create).toHaveBeenCalledWith({
      data: { blockerId: "me", blockedId: "author" },
    });
  });

  it("나 자신은 차단할 수 없다", async () => {
    db.boardPost.findUnique.mockResolvedValue(found("me"));

    await expect(blockAuthorOf({ blockerId: "me", target: { postId: "p1" } })).resolves.toMatchObject({
      ok: false,
      status: 400,
    });
    expect(db.userBlock.create).not.toHaveBeenCalled();
  });

  it("공지·자동 글의 작성자(운영자)는 차단할 수 없다", async () => {
    db.boardComment.findUnique.mockResolvedValue(found("admin", "ADMIN", null));

    await expect(blockAuthorOf({ blockerId: "me", target: { commentId: "c1" } })).resolves.toMatchObject({
      ok: false,
      status: 400,
    });
    expect(db.userBlock.create).not.toHaveBeenCalled();
  });

  it("이미 차단한 사용자를 다시 차단해도 성공이다", async () => {
    db.userBlock.create.mockRejectedValue(duplicate());

    await expect(blockAuthorOf({ blockerId: "me", target: { postId: "p1" } })).resolves.toEqual({ ok: true });
  });

  it("없는 글이면 404다", async () => {
    db.boardComment.findUnique.mockResolvedValue(null);

    await expect(blockAuthorOf({ blockerId: "me", target: { commentId: "gone" } })).resolves.toMatchObject({
      ok: false,
      status: 404,
    });
  });
});

describe("차단 목록", () => {
  it("차단한 사용자 id를 모은다", async () => {
    db.userBlock.findMany.mockResolvedValue([{ blockedId: "a" }, { blockedId: "b" }]);

    await expect(getBlockedUserIds("me")).resolves.toEqual(["a", "b"]);
  });

  it("목록 화면용 값에는 상대의 계정 id가 들어 있지 않다(익명성)", async () => {
    db.userBlock.findMany.mockResolvedValue([
      { id: "block1", createdAt: new Date(), blocked: { id: "secret-user-id", role: "USER", team: "samsung" } },
    ]);

    const [item] = await listBlocks("me");

    expect(item.id).toBe("block1");
    expect(item.displayName).toMatch(/^지나가는 .+ \d{4}$/);
    expect(JSON.stringify(item)).not.toContain("secret-user-id");
  });

  it("본인의 차단만 해제한다", async () => {
    db.userBlock.deleteMany.mockResolvedValue({ count: 1 });

    await expect(unblock("me", "block1")).resolves.toBe(true);
    expect(db.userBlock.deleteMany).toHaveBeenCalledWith({
      where: { id: "block1", blockerId: "me" },
    });
  });

  it("남의 차단 기록이거나 없는 기록이면 false다", async () => {
    db.userBlock.deleteMany.mockResolvedValue({ count: 0 });

    await expect(unblock("me", "someone-elses")).resolves.toBe(false);
  });
});
