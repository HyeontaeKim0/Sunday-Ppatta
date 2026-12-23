import { describe, expect, it } from "vitest";
import type { BoardComment } from "@/lib/types/BoardData";
import {
  addReplyToTree,
  countAllComments,
  removeComment,
  updateCommentContentInTree,
  updateCommentLikeInTree,
  withCommentDefaults,
} from "./commentTree";

const c = (id: string, replies: BoardComment[] = [], isDeleted = false) =>
  ({
    id,
    replies,
    isDeleted,
    commentLikeCount: 0,
    isLiked: false,
  }) as unknown as BoardComment;

const tree = () => [c("a", [c("a1", [c("a1x")])]), c("b")];

describe("commentTree", () => {
  it("답글까지 모두 센다", () => {
    expect(countAllComments(tree())).toBe(4);
  });

  it("삭제된 댓글은 세지 않고 그 아래 답글은 센다", () => {
    expect(countAllComments([c("a", [c("a1")], true), c("b")])).toBe(2);
  });

  it("답글이 있는 댓글을 지우면 삭제 표시만 하고 답글은 남긴다", () => {
    const next = removeComment(tree(), "a");
    expect(next[0].isDeleted).toBe(true);
    expect(next[0].content).toBe("");
    expect(next[0].replies?.[0].id).toBe("a1");
    expect(countAllComments(next)).toBe(3);
  });

  it("답글이 없는 댓글은 그냥 지운다", () => {
    const next = removeComment(tree(), "b");
    expect(next.map((x) => x.id)).toEqual(["a"]);
  });

  it("삭제 표시된 부모의 마지막 답글을 지우면 부모도 함께 지운다", () => {
    const afterParent = removeComment([c("a", [c("a1")])], "a");
    const next = removeComment(afterParent, "a1");
    expect(next).toEqual([]);
  });

  it("삭제 표시된 부모에 다른 답글이 남아 있으면 부모를 지키지 않고 둔다", () => {
    const afterParent = removeComment([c("a", [c("a1"), c("a2")])], "a");
    const next = removeComment(afterParent, "a1");
    expect(next[0].isDeleted).toBe(true);
    expect(next[0].replies?.map((x) => x.id)).toEqual(["a2"]);
  });

  it("삭제 표시된 조상이 연쇄로 정리된다", () => {
    let t = [c("a", [c("a1", [c("a1x")])])];
    t = removeComment(t, "a");
    t = removeComment(t, "a1");
    expect(t[0].isDeleted && t[0].replies?.[0].isDeleted).toBe(true);
    t = removeComment(t, "a1x");
    expect(t).toEqual([]);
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

  it("깊은 곳의 댓글 내용을 바꾸고 수정됨으로 표시한다", () => {
    const next = updateCommentContentInTree(tree(), "a1x", "새 내용");
    const leaf = next[0].replies?.[0].replies?.[0];
    expect(leaf?.content).toBe("새 내용");
    expect(leaf?.isEdited).toBe(true);
    expect(next[1].isEdited).toBeUndefined();
  });

  it("새 댓글에 기본값을 채운다", () => {
    const raw = { id: "x" } as unknown as BoardComment;
    const out = withCommentDefaults(raw);
    expect(out.commentLikeCount).toBe(0);
    expect(out.isLiked).toBe(false);
    expect(out.isDeleted).toBe(false);
    expect(out.isEdited).toBe(false);
    expect(out.replies).toEqual([]);
  });
});
