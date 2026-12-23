import ProfileAvatar from "@/components/team/ProfileAvatar";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";
import { countAllComments } from "../CommentSection/commentTree";
import formatDate from "@/lib/utils/formatDate";
import type { PostEditor } from "./usePostEditor";

/** 카테고리·제목(수정 모드면 입력창)과 작성자·조회수·댓글 수. */
export default function PostHeader({
  post,
  editor,
  viewCount,
}: {
  post: BoardPostDetail;
  editor: PostEditor;
  viewCount: number;
}) {
  const { isEditing } = editor;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2 flex-1">
          {/* 카테고리 */}
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {Object.entries(BOARD_CATEGORY_LABELS)
                .filter(([key]) => key !== "notice")
                .map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => editor.setCategory(key)}
                    className={`px-3 py-1 rounded-sm text-xs font-semibold border transition-colors ${
                      editor.category === key
                        ? "bg-signature text-white border-signature"
                        : "bg-white text-[#555555] border-[#e5e5e5] hover:border-signature hover:text-signature"
                    }`}
                  >
                    {label}
                  </button>
                ))}
            </div>
          ) : (
            <span className="text-[11px] font-medium text-[#6b7684] bg-[#f1f2f4] rounded px-1.5 py-0.5 w-fit">
              {BOARD_CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          )}

          {/* 제목 */}
          {isEditing ? (
            <input
              type="text"
              value={editor.title}
              onChange={(e) => editor.setTitle(e.target.value)}
              maxLength={100}
              placeholder="제목을 입력해주세요"
              className="w-full border border-[#e5e5e5] rounded-lg px-4 py-2.5 text-base font-bold text-[#111111] placeholder-[#a3a3a3] focus:outline-none focus:border-signature transition-colors"
            />
          ) : (
            <h1 className="text-lg md:text-xl font-bold text-[#111111] leading-snug">
              {post.title}
            </h1>
          )}
        </div>
      </div>

      {/* 작성자 정보 + 메타 */}
      <div className="flex items-center justify-between gap-3 text-xs text-[#737373] border-b border-neutral-200 pb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <ProfileAvatar
            team={post.author.team}
            size={36}
            isOperator={post.author.role === "ADMIN"}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-[#333333]">
              {post.author.displayName}
            </span>
            <span>{formatDate(post.createdAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="flex items-center gap-1">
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
            {viewCount}
          </span>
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
            {countAllComments(post.comments)}
          </span>
        </div>
      </div>
    </div>
  );
}
