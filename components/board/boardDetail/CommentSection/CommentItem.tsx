"use client";

import { useState } from "react";
import ReportBlockButton from "@/components/moderation/ReportBlockButton";
import { useOverlayState } from "@/components/auth/SSOModal";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import ProfileAvatar from "@/components/team/ProfileAvatar";
import type { BoardComment } from "@/lib/types/BoardData";
import formatRelativeTime from "@/lib/utils/FormatRelativeTime";
import CommentEditForm from "./CommentEditForm";
import ReplyForm from "./ReplyForm";

export default function CommentItem({
  comment,
  postId,
  currentUserId,
  ensureAuth,
  depth,
  onDelete,
  onReplyAdded,
  onLikeUpdated,
  onEdited,
}: {
  comment: BoardComment;
  postId: string;
  currentUserId?: string;
  /** false면 로그인 창을 띄웠거나 팀 선택으로 보낸 것이다. */
  ensureAuth: () => boolean;
  depth: number;
  onDelete: (id: string) => void;
  onReplyAdded: (parentId: string, newReply: BoardComment) => void;
  onEdited: (commentId: string, content: string) => void;
  onLikeUpdated: (
    commentId: string,
    liked: boolean,
    commentLikeCount: number,
  ) => void;
}) {
  const isPostAuthor = comment.isPostAuthor;
  const deleteModalState = useOverlayState();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [commentLikeCount, setCommentLikeCount] = useState(
    comment.commentLikeCount,
  );
  const [isLiked, setIsLiked] = useState(comment.isLiked ?? false);
  const [isLikePending, setIsLikePending] = useState(false);

  const handleToggleLike = async () => {
    if (!ensureAuth()) return;
    if (isLikePending) return;

    setIsLikePending(true);
    try {
      const res = await fetch(
        `/api/board/${postId}/comments/${comment.id}/like`,
        { method: "POST" },
      );
      if (res.ok) {
        const { liked, commentLikeCount: nextCount } = (await res.json()) as {
          liked: boolean;
          commentLikeCount: number;
        };
        setIsLiked(liked);
        setCommentLikeCount(nextCount);
        onLikeUpdated(comment.id, liked, nextCount);
      } else {
        const { error } = await res.json();
        alert(error ?? "좋아요 처리에 실패했습니다.");
      }
    } catch {
      alert("좋아요 처리 중 오류가 발생했습니다.");
    } finally {
      setIsLikePending(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/board/${postId}/comments/${comment.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        deleteModalState.close();
        onDelete(comment.id);
      } else {
        const { error } = await res.json();
        alert(error ?? "삭제에 실패했습니다.");
      }
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  const indentClass =
    depth === 1
      ? "ml-8 pl-4 border-l-2 border-[#e5e5e5]"
      : depth === 2
        ? "ml-8 pl-4 border-l-2 border-[#e5e5e5]"
        : "";

  // 대댓글
  const repliesList = comment.replies && comment.replies.length > 0 && (
    <ul className="flex flex-col">
      {comment.replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          postId={postId}
          currentUserId={currentUserId}
          ensureAuth={ensureAuth}
          depth={depth + 1}
          onDelete={onDelete}
          onReplyAdded={onReplyAdded}
          onLikeUpdated={onLikeUpdated}
          onEdited={onEdited}
        />
      ))}
    </ul>
  );

  // 지워진 댓글은 자리만 남기고 답글을 이어서 보여 준다.
  if (comment.isDeleted) {
    return (
      <li id={`comment-${comment.id}`} className={indentClass}>
        <p className="py-3 text-sm text-[#a3a3a3]">삭제된 댓글입니다.</p>
        {repliesList}
      </li>
    );
  }

  return (
    <li id={`comment-${comment.id}`} className={indentClass}>
      <div className="flex gap-3 py-3">
        {/* <Avatar size={depth === 0 ? 32 : 28} /> */}
        <div className="flex-1 flex  gap-3">
          <div>
            <ProfileAvatar
              team={comment.author.team}
              size={36}
              isOperator={comment.author.role === "ADMIN"}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#333333]">
                {comment.author.displayName}
              </span>
              {isPostAuthor && (
                <span className="text-[10px] font-semibold text-signature">
                  (글쓴이)
                </span>
              )}
            </div>
            {isEditing ? (
              <CommentEditForm
                postId={postId}
                commentId={comment.id}
                initialContent={comment.content}
                onSaved={(content) => {
                  onEdited(comment.id, content);
                  setIsEditing(false);
                }}
                onCancel={() => setIsEditing(false)}
              />
            ) : (
              <p className="text-sm text-[#111111] leading-relaxed whitespace-pre-wrap mt-1">
                {comment.content}
              </p>
            )}

            <span className="text-xs text-[#737373] mt-1">
              {formatRelativeTime(comment.createdAt)}
              {comment.isEdited && " · 수정됨"}
            </span>
            <div className="flex items-center gap-2 mt-2">
              {/* 답글 버튼 - depth 0, 1만 가능 */}
              {depth < 2 && (
                <button
                  onClick={() => {
                    if (showReplyForm || ensureAuth()) {
                      setShowReplyForm((v) => !v);
                    }
                  }}
                  className="text-xs text-[#737373] hover:text-signature transition-colors"
                >
                  {showReplyForm ? "취소" : "답글"}
                </button>
              )}
              {!comment.isMine && comment.author.role !== "ADMIN" && (
                <ReportBlockButton
                  commentId={comment.id}
                  currentUserId={currentUserId}
                />
              )}
              {comment.isMine && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-[#737373] hover:text-signature transition-colors"
                >
                  수정
                </button>
              )}
              {comment.isMine && (
                <button
                  onClick={deleteModalState.open}
                  disabled={isDeleting}
                  className="text-xs text-[#737373] hover:text-red-400 transition-colors disabled:opacity-50"
                >
                  삭제
                </button>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={isLikePending}
          className={`items-center gap-1 text-xs transition-colors disabled:cursor-default ${
            isLiked ? "text-red-500" : "text-[#737373] hover:text-red-400"
          }`}
          aria-label={isLiked ? "좋아요 취소" : "좋아요"}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{commentLikeCount}</span>
        </button>
      </div>
      {/* 인라인 답글 입력폼 */}
      {showReplyForm && (
        <ReplyForm
          postId={postId}
          parentId={comment.id}
          onSubmit={(newReply) => {
            onReplyAdded(comment.id, newReply);
            setShowReplyForm(false);
          }}
          onCancel={() => setShowReplyForm(false)}
        />
      )}

      {repliesList}

      <DeleteConfirmModal
        state={deleteModalState}
        title="댓글을 삭제하시겠어요?"
        description="삭제한 댓글은 복구할 수 없습니다."
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
    </li>
  );
}
