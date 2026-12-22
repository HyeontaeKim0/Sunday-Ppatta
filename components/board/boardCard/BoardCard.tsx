import Image from "next/image";
import { getOptimizedCloudinaryUrl } from "@/lib/utils/cloudinary";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";
import type { BoardPost } from "@/lib/types/BoardData";
import formatRelativeTime from "@/lib/utils/FormatRelativeTime";

export type { BoardPost };

export default function BoardCard({
  post,
  displayViewCount,
}: {
  post: BoardPost;
  displayViewCount?: number;
}) {
  const viewCount = displayViewCount ?? post.viewCount;
  const formattedDate = new Date(post.createdAt).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return (
    <div className="flex flex-col w-full rounded-lg bg-white overflow-hidden border border-[#e5e5e5] px-4 py-4 md:px-6 md:py-5 gap-3 cursor-pointer hover:border-signature transition-colors">
      {/* 상단: 카테고리 + 제목 (사진이 있으면 오른쪽에 대표 사진) */}
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-[11px] font-medium text-[#6b7684] bg-[#f1f2f4] rounded px-1.5 py-0.5 w-fit">
            {BOARD_CATEGORY_LABELS[post.category] ?? post.category}
          </span>
          <h3 className="text-base font-bold text-[#111111] leading-snug line-clamp-1">
            {post.title}
          </h3>
          <p className="text-sm text-[#737373] leading-relaxed line-clamp-2">
            {post.content}
          </p>
        </div>
        {post.images.length > 0 && (
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f1f2f4] md:h-24 md:w-24">
            <Image
              src={getOptimizedCloudinaryUrl(post.images[0], { width: 240 })}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
            {post.images.length > 1 && (
              <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium leading-none text-white">
                {post.images.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 태그 */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs text-[#333333] bg-[#f5f5f5] rounded-sm px-2 py-0.5"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* 하단: 작성자 + 날짜 + 조회/댓글 */}
      <div className="flex items-center justify-between text-xs text-[#737373] border-t border-neutral-200 pt-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#555555]">
            {post.author.displayName}
          </span>
          <span>·</span>
          <span>{formatRelativeTime(post.createdAt)}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {post.likeCount}
          </span>
          {/* 뷰 카운터가 있으나 굳이 보여줄 필요 없어보임 */}
          {/* <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {post.viewCount}
          </span> */}
          <span className="flex items-center gap-1">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {post._count.comments}
          </span>
        </div>
      </div>
    </div>
  );
}
