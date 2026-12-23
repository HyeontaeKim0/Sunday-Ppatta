import PostImageGallery from "@/components/board/PostImageGallery";
import PostImagePicker from "@/components/board/PostImagePicker";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import type { PostEditor } from "./usePostEditor";

/** 본문과 사진. 수정 모드에서는 사진 선택기와 입력창. */
export default function PostBody({
  post,
  editor,
}: {
  post: BoardPostDetail;
  editor: PostEditor;
}) {
  if (editor.isEditing) {
    return (
      <div className="flex flex-col gap-4">
        <PostImagePicker images={editor.images} onChange={editor.setImages} />
        <textarea
          value={editor.content}
          onChange={(e) => editor.setContent(e.target.value)}
          maxLength={3000}
          rows={14}
          placeholder="내용을 입력해주세요"
          className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none focus:border-signature transition-colors resize-none leading-relaxed"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-sm text-[#111111] leading-7 whitespace-pre-wrap">
        {post.content}
      </div>
      <PostImageGallery images={post.images ?? []} />
    </div>
  );
}
