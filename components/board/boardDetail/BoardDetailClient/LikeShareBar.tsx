"use client";

import { useState } from "react";
import { ToggleButton } from "@heroui/react";
import ShareButton from "@/components/share/ShareButton";

/** 좋아요 버튼(로그인·팀 확인 포함)과 공유 버튼. */
export default function LikeShareBar({
  postId,
  title,
  initialLikeCount,
  initialIsLiked,
  ensureAuth,
}: {
  postId: string;
  title: string;
  initialLikeCount: number;
  initialIsLiked: boolean;
  /** false면 로그인 창을 띄웠거나 팀 선택으로 보낸 것이다. */
  ensureAuth: () => boolean;
}) {
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isLikePending, setIsLikePending] = useState(false);

  const handleToggleLike = async () => {
    if (!ensureAuth()) return;
    if (isLikePending) return;

    setIsLikePending(true);
    try {
      const res = await fetch(`/api/board/${postId}/like`, { method: "POST" });
      if (res.ok) {
        const { liked, likeCount: nextLikeCount } = await res.json();
        setIsLiked(liked);
        setLikeCount(nextLikeCount);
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

  return (
    <div className="flex items-center justify-center gap-2">
      <ToggleButton
        isSelected={isLiked}
        onPress={handleToggleLike}
        isDisabled={isLikePending}
        className="flex items-center gap-1.5 rounded-lg border border-[#e5e5e5] bg-white! px-4 py-2 text-sm font-semibold text-[#111111] hover:bg-[#f5f5f5]! transition-colors disabled:opacity-50 cursor-pointer"
        aria-label={isLiked ? "좋아요 취소" : "좋아요"}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill={isLiked ? "red" : "none"}
          stroke="red"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {likeCount}
      </ToggleButton>
      <ShareButton title={title} />
    </div>
  );
}
