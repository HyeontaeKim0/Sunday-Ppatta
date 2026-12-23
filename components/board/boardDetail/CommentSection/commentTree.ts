import type { BoardComment } from "@/lib/types/BoardData";

/** 댓글 트리에서 댓글과 모든 답글의 개수를 센다. */
export function countAllComments(comments: BoardComment[]): number {
  return comments.reduce((acc, c) => {
    return acc + 1 + countAllComments(c.replies ?? []);
  }, 0);
}

export function deleteFromTree(
  comments: BoardComment[],
  id: string,
): BoardComment[] {
  return comments
    .filter((c) => c.id !== id)
    .map((c) => ({ ...c, replies: deleteFromTree(c.replies ?? [], id) }));
}

export function addReplyToTree(
  comments: BoardComment[],
  parentId: string,
  newReply: BoardComment,
): BoardComment[] {
  return comments.map((c) => {
    if (c.id === parentId) {
      return { ...c, replies: [...(c.replies ?? []), newReply] };
    }
    return {
      ...c,
      replies: addReplyToTree(c.replies ?? [], parentId, newReply),
    };
  });
}

export function updateCommentLikeInTree(
  comments: BoardComment[],
  commentId: string,
  liked: boolean,
  commentLikeCount: number,
): BoardComment[] {
  return comments.map((c) => {
    if (c.id === commentId) {
      return { ...c, isLiked: liked, commentLikeCount };
    }
    return {
      ...c,
      replies: updateCommentLikeInTree(
        c.replies ?? [],
        commentId,
        liked,
        commentLikeCount,
      ),
    };
  });
}

/** 방금 작성한 댓글을 화면용 기본값으로 채운다. */
export function withCommentDefaults(comment: BoardComment): BoardComment {
  return {
    ...comment,
    commentLikeCount: comment.commentLikeCount ?? 0,
    isLiked: false,
    replies: comment.replies ?? [],
  };
}
