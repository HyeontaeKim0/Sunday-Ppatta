import type { BoardPostDetail } from "@/lib/types/BoardData";
import type { PostEditor } from "./usePostEditor";

/** 태그 목록. 수정 모드에서는 태그 입력창(최대 5개). */
export default function PostTags({
  post,
  editor,
}: {
  post: BoardPostDetail;
  editor: PostEditor;
}) {
  const { tags } = editor;

  if (editor.isEditing) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2 border border-[#e5e5e5] rounded-lg px-4 py-3 min-h-[48px] focus-within:border-signature transition-colors">
          {tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-1 text-xs text-[#333333] bg-[#f5f5f5] rounded-sm px-3 py-1"
            >
              #{tag}
              <button
                type="button"
                onClick={() => editor.setTags(tags.filter((t) => t !== tag))}
                className="ml-1 text-[#333333] hover:text-red-400 transition-colors leading-none"
              >
                ×
              </button>
            </span>
          ))}
          {tags.length < 5 && (
            <input
              type="text"
              value={editor.tagInput}
              onChange={(e) => editor.setTagInput(e.target.value)}
              onKeyDown={editor.onTagKeyDown}
              placeholder={tags.length === 0 ? "#태그 입력 (Enter로 추가)" : ""}
              className="flex-1 min-w-[120px] text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none bg-transparent"
            />
          )}
        </div>
        <p className="text-xs text-[#737373]">
          최대 5개, Enter 또는 쉼표로 추가
        </p>
      </div>
    );
  }

  if (post.tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 border-t border-neutral-200 pt-4">
      {post.tags.map((tag) => (
        <span
          key={tag}
          className="text-xs text-[#333333] bg-[#f5f5f5] rounded-sm px-3 py-1"
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}
