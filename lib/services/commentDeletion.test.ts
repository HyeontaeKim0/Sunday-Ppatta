import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { deleteBoardComment } from "@/lib/services/boardService";

type Row = { parentId: string | null; deletedAt: Date | null; replies: number };
const rows = new Map<string, Row>();

vi.mock("react", () => ({ cache: <T>(fn: T) => fn }));
vi.mock("@/lib/prisma", () => {
  const tx = {
    boardComment: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        const r = rows.get(where.id);
        return r
          ? {
              parentId: r.parentId,
              deletedAt: r.deletedAt,
              _count: { replies: r.replies },
            }
          : null;
      }),
      update: vi.fn(),
      delete: vi.fn(async ({ where }: { where: { id: string } }) => {
        const r = rows.get(where.id)!;
        if (r.parentId) rows.get(r.parentId)!.replies -= 1;
        rows.delete(where.id);
      }),
    },
    boardCommentLike: { deleteMany: vi.fn() },
    report: { updateMany: vi.fn() },
  };
  return {
    prisma: { $transaction: (fn: (t: typeof tx) => unknown) => fn(tx) },
    tx,
  };
});

const { tx } = (await import("@/lib/prisma")) as unknown as {
  tx: Record<string, Record<string, ReturnType<typeof vi.fn>>>;
};

function seed(
  list: Array<[id: string, parentId: string | null, deleted?: boolean]>,
) {
  rows.clear();
  for (const [id, parentId, deleted] of list) {
    rows.set(id, {
      parentId,
      deletedAt: deleted ? new Date() : null,
      replies: 0,
    });
  }
  for (const [, r] of rows) if (r.parentId) rows.get(r.parentId)!.replies += 1;
}

beforeEach(() => vi.clearAllMocks());

describe("deleteBoardComment", () => {
  it("답글이 있으면 행을 지우지 않고 삭제 표시한다(내용은 비운다)", async () => {
    seed([
      ["a", null],
      ["a1", "a"],
    ]);

    expect(await deleteBoardComment("a")).toEqual({
      removed: true,
      soft: true,
    });

    expect(tx.boardComment.update).toHaveBeenCalledWith({
      where: { id: "a" },
      data: expect.objectContaining({ content: "", commentLikeCount: 0 }),
    });
    expect(tx.boardComment.delete).not.toHaveBeenCalled();
    expect(tx.boardCommentLike.deleteMany).toHaveBeenCalledWith({
      where: { commentId: "a" },
    });
    expect(tx.report.updateMany).toHaveBeenCalled();
  });

  it("답글이 없으면 행을 지운다", async () => {
    seed([["a", null]]);

    expect(await deleteBoardComment("a")).toEqual({
      removed: true,
      soft: false,
    });
    expect(rows.has("a")).toBe(false);
  });

  it("삭제 표시된 부모의 마지막 답글을 지우면 부모도 함께 지운다", async () => {
    seed([
      ["a", null, true],
      ["a1", "a"],
    ]);

    await deleteBoardComment("a1");

    expect(rows.size).toBe(0);
  });

  it("삭제 표시된 조상이 여러 단계여도 끝까지 정리한다", async () => {
    seed([
      ["a", null, true],
      ["a1", "a", true],
      ["a2", "a1"],
    ]);

    await deleteBoardComment("a2");

    expect(rows.size).toBe(0);
  });

  it("부모에 다른 답글이 남아 있으면 부모는 둔다", async () => {
    seed([
      ["a", null, true],
      ["a1", "a"],
      ["a2", "a"],
    ]);

    await deleteBoardComment("a1");

    expect([...rows.keys()]).toEqual(["a", "a2"]);
  });

  it("살아 있는 부모는 답글이 모두 사라져도 지우지 않는다", async () => {
    seed([
      ["a", null],
      ["a1", "a"],
    ]);

    await deleteBoardComment("a1");

    expect([...rows.keys()]).toEqual(["a"]);
  });

  it("없는 댓글이나 이미 삭제 표시된 댓글은 아무것도 하지 않는다", async () => {
    seed([
      ["a", null, true],
      ["a1", "a"],
    ]);

    expect(await deleteBoardComment("none")).toEqual({ removed: false });
    expect(await deleteBoardComment("a")).toEqual({ removed: false });
    expect(tx.boardComment.update).not.toHaveBeenCalled();
    expect(prisma).toBeDefined();
  });
});
