import PostImagePicker from "@/components/board/PostImagePicker";
import type { PostDraft } from "./usePostDraft";

/** 글쓰기 화면의 제목·사진·내용·태그 입력 칸. 일반 글과 공지가 함께 쓴다. */
export default function PostFormFields({
  draft,
  titlePlaceholder = "제목을 입력해주세요",
  contentPlaceholder = "내용을 입력해주세요",
}: {
  draft: PostDraft;
  titlePlaceholder?: string;
  contentPlaceholder?: string;
}) {
  const { title, content, tags } = draft;

  return (
    <>
      {/* 제목 */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-[#333333]">
          제목 <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => draft.setTitle(e.target.value)}
          placeholder={titlePlaceholder}
          maxLength={100}
          className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none focus:border-signature transition-colors"
        />
        <div className="text-right text-xs text-[#737373]">
          {title.length}/100
        </div>
      </div>

      {/* 이미지 */}
      <PostImagePicker images={draft.images} onChange={draft.setImages} />

      {/* 본문 */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-[#333333]">
          내용 <span className="text-red-400">*</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => draft.setContent(e.target.value)}
          placeholder={contentPlaceholder}
          maxLength={3000}
          rows={12}
          className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none focus:border-signature transition-colors resize-none leading-relaxed"
        />
        <div className="text-right text-xs text-[#737373]">
          {content.length}/3000
        </div>
      </div>

      {/* 태그 */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-[#333333]">
          태그{" "}
          <span className="text-xs text-[#737373] font-normal">
            (최대 5개, Enter 또는 쉼표로 추가)
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2 border border-[#e5e5e5] rounded-lg px-4 py-3 min-h-[48px] focus-within:border-signature transition-colors">
          {tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-1 text-xs text-[#333333] bg-[#f5f5f5] rounded-sm px-3 py-1"
            >
              #{tag}
              <button
                type="button"
                onClick={() => draft.removeTag(tag)}
                className="ml-1 text-[#333333] hover:text-red-400 transition-colors text-xs leading-none"
                aria-label={`${tag} 태그 삭제`}
              >
                ×
              </button>
            </span>
          ))}
          {tags.length < 5 && (
            <input
              type="text"
              value={draft.tagInput}
              onChange={(e) => draft.setTagInput(e.target.value)}
              onKeyDown={draft.onTagKeyDown}
              placeholder={tags.length === 0 ? "#태그 입력" : ""}
              className="flex-1 min-w-[100px] text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none bg-transparent"
            />
          )}
        </div>
      </div>
    </>
  );
}
