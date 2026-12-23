"use client";

import { useState } from "react";
import type { BoardComment } from "@/lib/types/BoardData";

/** 최상위 댓글 입력창. 로그인·팀이 없으면 안내 문구와 버튼을 보여 준다. */
export default function RootCommentForm({
  postId,
  currentUserId,
  hasTeam,
  ensureAuth,
  onAdded,
}: {
  postId: string;
  currentUserId?: string;
  hasTeam: boolean;
  ensureAuth: () => boolean;
  onAdded: (comment: BoardComment) => void;
}) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/board/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (res.ok) {
        onAdded((await res.json()) as BoardComment);
        setContent("");
      } else {
        const { error } = await res.json();
        alert(error ?? "댓글 작성에 실패했습니다.");
      }
    } catch {
      alert("댓글 작성 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!(currentUserId && hasTeam)) {
    return (
      <div className="flex flex-col items-center gap-3 py-5 bg-[#fafafa] rounded-lg border border-[#e5e5e5]">
        <p className="text-sm text-[#737373]">
          {currentUserId
            ? "댓글을 쓰려면 응원팀을 먼저 골라주세요."
            : "댓글을 작성하려면 로그인이 필요합니다."}
        </p>
        <button
          onClick={ensureAuth}
          className="cursor-pointer px-5 py-1.5 rounded-lg text-sm font-semibold bg-signature text-white hover:brightness-90 transition-colors"
        >
          {currentUserId ? "응원팀 고르기" : "시작하기"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 bg-[#fafafa] rounded-lg border border-[#e5e5e5] p-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="댓글을 입력해주세요..."
        rows={3}
        maxLength={500}
        className="w-full bg-transparent text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none resize-none leading-relaxed"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#737373]">{content.length}/500</span>
        <button
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
          className="px-5 py-1.5 rounded-lg text-sm font-semibold bg-signature text-white hover:brightness-90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "등록 중..." : "댓글 등록"}
        </button>
      </div>
    </div>
  );
}
