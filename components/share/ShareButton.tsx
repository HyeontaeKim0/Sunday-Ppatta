"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

/** 휴대폰에서는 시스템 공유창을, 없으면 현재 주소를 복사한다. */
export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      // 공유창을 닫은 것은 실패가 아니다.
      if (error instanceof Error && error.name === "AbortError") return;
      window.prompt("이 주소를 복사해 주세요.", url);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="flex items-center gap-1.5 self-stretch rounded-lg border border-[#e5e5e5] px-4 text-sm font-semibold text-[#111111] hover:bg-[#f5f5f5] cursor-pointer"
    >
      <Share2 className="h-3.5 w-3.5" aria-hidden />
      <span aria-live="polite">{copied ? "링크를 복사했어요" : "공유"}</span>
    </button>
  );
}
