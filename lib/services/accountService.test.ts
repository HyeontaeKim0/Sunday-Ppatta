import { beforeEach, describe, expect, it, vi } from "vitest";

const tx = {
  boardPost: { findMany: vi.fn(), updateMany: vi.fn() },
  boardPostLike: { findMany: vi.fn() },
  boardCommentLike: { findMany: vi.fn() },
  boardComment: { updateMany: vi.fn() },
  boardPostView: { deleteMany: vi.fn() },
  user: { delete: vi.fn() },
};

vi.mock("@/lib/prisma", () => ({
  prisma: { $transaction: vi.fn(async (run: (t: typeof tx) => unknown) => run(tx)) },
}));

import { deleteAccount } from "./accountService";

beforeEach(() => {
  vi.clearAllMocks();
  tx.boardPost.findMany.mockResolvedValue([]);
  tx.boardPostLike.findMany.mockResolvedValue([]);
  tx.boardCommentLike.findMany.mockResolvedValue([]);
});

describe("deleteAccount", () => {
  it("계정을 지우고 조회 기록(u:계정id)도 함께 지운다", async () => {
    await deleteAccount("user1");

    expect(tx.boardPostView.deleteMany).toHaveBeenCalledWith({
      where: { viewerKey: "u:user1" },
    });
    expect(tx.user.delete).toHaveBeenCalledWith({ where: { id: "user1" } });
  });

  it("누른 좋아요만큼 글·댓글의 저장된 좋아요 수를 하나씩 줄인다", async () => {
    tx.boardPostLike.findMany.mockResolvedValue([{ postId: "p1" }, { postId: "p2" }]);
    tx.boardCommentLike.findMany.mockResolvedValue([{ commentId: "c1" }]);

    await deleteAccount("user1");

    expect(tx.boardPost.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ["p1", "p2"] } },
      data: { likeCount: { decrement: 1 } },
    });
    expect(tx.boardComment.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ["c1"] } },
      data: { commentLikeCount: { decrement: 1 } },
    });
  });

  it("좋아요가 없으면 수를 건드리지 않는다", async () => {
    await deleteAccount("user1");

    expect(tx.boardPost.updateMany).not.toHaveBeenCalled();
    expect(tx.boardComment.updateMany).not.toHaveBeenCalled();
  });

  it("지워진 글의 사진 주소를 모두 돌려준다", async () => {
    tx.boardPost.findMany.mockResolvedValue([
      { images: ["a.jpg", "b.jpg"] },
      { images: [] },
      { images: ["c.jpg"] },
    ]);

    await expect(deleteAccount("user1")).resolves.toEqual(["a.jpg", "b.jpg", "c.jpg"]);
  });

  it("계정 삭제가 실패하면 오류를 그대로 던진다(트랜잭션이 되돌려진다)", async () => {
    tx.user.delete.mockRejectedValue(new Error("db"));

    await expect(deleteAccount("user1")).rejects.toThrow("db");
  });
});
