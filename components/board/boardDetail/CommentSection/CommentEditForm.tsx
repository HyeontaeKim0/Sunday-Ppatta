"use client";

import { useState } from "react";

/** 내 댓글을 그 자리에서 고치는 입력창. */
export default function CommentEditForm({
  postId,
  commentId,
  initialContent,
  onSaved,
  onCancel,
}: {
  postId: string;
  commentId: string;
  initialContent: string;
  onSaved: (content: string) => void;
  onCancel: () => void;
}) {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);

  const unchanged = content.trim() === initialContent.trim();

  const handleSave = async () => {
    if (!content.trim() || unchanged || isSaving) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/board/${postId}/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (res.ok) {
        const data = (await res.json()) as { content: string };
        onSaved(data.content);
      } else {
        const { error } = await res.json();
        alert(error ?? "댓글 수정에 실패했습니다.");
      }
    } catch {
      alert("댓글 수정 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-1 flex flex-col gap-2 rounded-lg border border-[#e5e5e5] bg-[#f5f5f5] p-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        maxLength={500}
        autoFocus
        className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#111111] placeholder-[#a3a3a3] focus:outline-none"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#737373]">{content.length}/500</span>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg border border-[#e5e5e5] px-3 py-1 text-xs font-semibold text-[#555555] transition-colors hover:bg-white"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!content.trim() || unchanged || isSaving}
            className="rounded-lg bg-signature px-3 py-1 text-xs font-semibold text-white transition-colors hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSaving ? "저장 중..." : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
