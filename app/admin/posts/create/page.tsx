"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PostFormFields from "@/components/board/PostFormFields";
import { usePostDraft } from "@/components/board/usePostDraft";

export default function AdminNoticeCreatePage() {
  const router = useRouter();
  const draft = usePostDraft();
  const [isLoading, setIsLoading] = useState(false);

  const { title, content, tags, images } = draft;
  const isValid = title.trim() && content.trim();

  const handleSubmit = async () => {
    if (!isValid) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "notice",
          title,
          content,
          tags,
          images,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        alert(error);
        return;
      }

      router.push("/admin/posts?category=notice");
    } catch {
      alert("공지 작성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-neutral-800">공지 작성</h1>
          <p className="mt-1 text-sm text-neutral-400">
            관리자 전용 공지 게시글을 작성합니다.
          </p>
        </div>
        <Link
          href="/admin/posts?category=notice"
          className="shrink-0 text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
        >
          ← 목록으로
        </Link>
      </div>

      <div className="flex flex-col gap-5 rounded-xl border border-neutral-200 bg-white px-4 py-5 shadow-sm md:px-8 md:py-8">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-[#333333]">카테고리</label>
          <span className="inline-flex w-fit rounded-sm bg-neutral-100 px-3 py-1 text-xs font-semibold text-[#000000]">
            공지
          </span>
        </div>

        <PostFormFields
          draft={draft}
          titlePlaceholder="공지 제목을 입력해주세요"
          contentPlaceholder="공지 내용을 입력해주세요"
        />
      </div>

      <div className="mt-4 flex gap-3">
        <Link
          href="/admin/posts?category=notice"
          className="flex-1 rounded-xl border border-[#e5e5e5] px-6 py-3 text-center text-sm font-semibold text-[#555555] hover:bg-[#f5f5f5] transition-colors md:flex-none"
        >
          취소
        </Link>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!isValid || isLoading}
          className={`flex-1 rounded-xl px-6 py-3 text-sm font-semibold transition-colors md:flex-none ${
            isValid && !isLoading
              ? "bg-[#000000] text-white hover:bg-[#333333]"
              : "cursor-not-allowed bg-[#a3a3a3] text-white"
          }`}
        >
          {isLoading ? "등록 중..." : "공지 등록"}
        </button>
      </div>
    </div>
  );
}
