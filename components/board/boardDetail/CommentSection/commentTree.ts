import type { BoardComment } from "@/lib/types/BoardData";

/** 댓글 트리에서 지워지지 않은 댓글(답글 포함)의 개수를 센다. */
export function countAllComments(comments: BoardComment[]): number {
  return comments.reduce((acc, c) => {
    return acc + (c.isDeleted ? 0 : 1) + countAllComments(c.replies ?? []);
  }, 0);
}

/**
 * 서버의 삭제 규칙을 화면에도 똑같이 적용한다.
 * 답글이 있으면 "삭제된 댓글"로 바꾸고, 없으면 지운다. 지운 뒤 부모가 삭제 표시이고
 * 남은 답글이 없으면 부모도 지운다.
 */
export function removeComment(
  comments: BoardComment[],
  id: string,
): BoardComment[] {
  return comments.flatMap((c) => {
    if (c.id === id) {
      if ((c.replies ?? []).length > 0) {
        return [
          {
            ...c,
            isDeleted: true,
            content: "",
            commentLikeCount: 0,
            isLiked: false,
            isMine: false,
            isPostAuthor: false,
          },
        ];
      }
      return [];
    }
    const replies = removeComment(c.replies ?? [], id);
    // 이 댓글이 삭제 표시인데 답글이 모두 사라졌다면 함께 정리한다.
    if (c.isDeleted && replies.length === 0 && (c.replies ?? []).length > 0) {
      return [];
    }
    return [{ ...c, replies }];
  });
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

/** 댓글 내용을 새 값으로 바꾸고 수정됨으로 표시한다. */
export function updateCommentContentInTree(
  comments: BoardComment[],
  commentId: string,
  content: string,
): BoardComment[] {
  return comments.map((c) =>
    c.id === commentId
      ? { ...c, content, isEdited: true }
      : {
          ...c,
          replies: updateCommentContentInTree(
            c.replies ?? [],
            commentId,
            content,
          ),
        },
  );
}

/** 방금 작성한 댓글을 화면용 기본값으로 채운다. */
export function withCommentDefaults(comment: BoardComment): BoardComment {
  return {
    ...comment,
    commentLikeCount: comment.commentLikeCount ?? 0,
    isLiked: false,
    isDeleted: false,
    isEdited: false,
    replies: comment.replies ?? [],
  };
}
