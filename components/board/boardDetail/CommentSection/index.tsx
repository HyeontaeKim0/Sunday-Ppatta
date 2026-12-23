"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGate } from "@/components/board/useAuthGate";
import type { BoardComment } from "@/lib/types/BoardData";
import CommentItem from "./CommentItem";
import RootCommentForm from "./RootCommentForm";
import {
  addReplyToTree,
  countAllComments,
  removeComment,
  updateCommentContentInTree,
  updateCommentLikeInTree,
  withCommentDefaults,
} from "./commentTree";

interface CommentSectionProps {
  postId: string;
  comments: BoardComment[];
  currentUserId?: string;
  hasTeam?: boolean;
}

export default function CommentSection({
  postId,
  comments: initialComments,
  currentUserId,
  hasTeam = false,
}: CommentSectionProps) {
  const router = useRouter();
  const { ensure, loginModal } = useAuthGate({ currentUserId, hasTeam });
  const [comments, setComments] = useState<BoardComment[]>(initialComments);

  const totalCount = countAllComments(comments);

  const handleRootAdded = (newComment: BoardComment) => {
    setComments((prev) => [...prev, withCommentDefaults(newComment)]);
    router.refresh();
  };

  const handleDelete = (id: string) => {
    setComments((prev) => removeComment(prev, id));
    router.refresh();
  };

  const handleReplyAdded = (parentId: string, newReply: BoardComment) => {
    setComments((prev) =>
      addReplyToTree(prev, parentId, withCommentDefaults(newReply)),
    );
    router.refresh();
  };

  const handleLikeUpdated = (
    commentId: string,
    liked: boolean,
    commentLikeCount: number,
  ) => {
    setComments((prev) =>
      updateCommentLikeInTree(prev, commentId, liked, commentLikeCount),
    );
  };

  const handleEdited = (commentId: string, content: string) => {
    setComments((prev) => updateCommentContentInTree(prev, commentId, content));
  };

  return (
    <section className="flex flex-col gap-4">
      {/* 댓글 헤더 */}
      <div className="flex items-center gap-2">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#555555"
          strokeWidth="2"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="text-sm font-bold text-[#333333]">
          댓글 <span className="text-signature font-bold">{totalCount}</span>
        </span>
      </div>

      <RootCommentForm
        postId={postId}
        currentUserId={currentUserId}
        hasTeam={hasTeam}
        ensureAuth={ensure}
        onAdded={handleRootAdded}
      />
      {loginModal}

      {/* 댓글 목록 */}
      {comments.length === 0 ? (
        <div className="text-center py-8 text-sm text-[#737373]">
          첫 번째 댓글을 남겨보세요 :)
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-200">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              currentUserId={currentUserId}
              ensureAuth={ensure}
              depth={0}
              onDelete={handleDelete}
              onReplyAdded={handleReplyAdded}
              onLikeUpdated={handleLikeUpdated}
              onEdited={handleEdited}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
