import { describe, expect, it } from "vitest";
import type { BoardComment } from "@/lib/types/BoardData";
import {
  addReplyToTree,
  countAllComments,
  deleteFromTree,
  updateCommentLikeInTree,
  withCommentDefaults,
} from "./commentTree";

const c = (id: string, replies: BoardComment[] = []) =>
  ({
    id,
    replies,
    commentLikeCount: 0,
    isLiked: false,
  }) as unknown as BoardComment;

const tree = () => [c("a", [c("a1", [c("a1x")])]), c("b")];

describe("commentTree", () => {
  it("답글까지 모두 센다", () => {
    expect(countAllComments(tree())).toBe(4);
  });

  it("댓글을 지우면 그 아래 답글도 함께 사라진다", () => {
    const next = deleteFromTree(tree(), "a1");
    expect(countAllComments(next)).toBe(2);
  });

  it("깊은 곳의 부모에도 답글을 붙인다", () => {
    const next = addReplyToTree(tree(), "a1x", c("n"));
    expect(next[0].replies?.[0].replies?.[0].replies?.[0].id).toBe("n");
  });

  it("좋아요 상태를 깊은 곳에서도 바꾼다", () => {
    const next = updateCommentLikeInTree(tree(), "a1x", true, 3);
    const leaf = next[0].replies?.[0].replies?.[0];
    expect(leaf?.isLiked).toBe(true);
    expect(leaf?.commentLikeCount).toBe(3);
  });

  it("새 댓글에 기본값을 채운다", () => {
    const raw = { id: "x" } as unknown as BoardComment;
    const out = withCommentDefaults(raw);
    expect(out.commentLikeCount).toBe(0);
    expect(out.isLiked).toBe(false);
    expect(out.replies).toEqual([]);
  });
});
