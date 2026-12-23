"use client";

import { useState } from "react";
import type { BoardComment } from "@/lib/types/BoardData";

export default function ReplyForm({
  postId,
  parentId,
  onSubmit,
  onCancel,
}: {
  postId: string;
  parentId: string;
  onSubmit: (comment: BoardComment) => void;
  onCancel: () => void;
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
        body: JSON.stringify({ content: content.trim(), parentId }),
      });
      if (res.ok) {
        const newComment = (await res.json()) as BoardComment;
        onSubmit(newComment);
        setContent("");
      } else {
        const { error } = await res.json();
        alert(error ?? "답글 작성에 실패했습니다.");
      }
    } catch {
      alert("답글 작성 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-2 bg-[#f5f5f5] rounded-lg border border-[#e5e5e5] p-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="답글을 입력해주세요..."
        rows={2}
        maxLength={500}
        autoFocus
        className="w-full bg-transparent text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none resize-none leading-relaxed"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#737373]">{content.length}/500</span>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1 rounded-lg text-xs font-semibold text-[#555555] border border-[#e5e5e5] hover:bg-white transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting}
            className="px-3 py-1 rounded-lg text-xs font-semibold bg-signature text-white hover:brightness-90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "등록 중..." : "등록"}
          </button>
        </div>
      </div>
    </div>
  );
}
