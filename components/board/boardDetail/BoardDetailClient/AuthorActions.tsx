import type { PostEditor } from "./usePostEditor";

/** 작성자에게만 보이는 수정·삭제(수정 중에는 취소·저장) 버튼. */
export default function AuthorActions({
  editor,
  isDeleting,
  onDelete,
}: {
  editor: PostEditor;
  isDeleting: boolean;
  onDelete: () => void;
}) {
  return (
    <div className="flex gap-2 shrink-0 justify-end">
      {editor.isEditing ? (
        <>
          <button
            onClick={editor.cancel}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-[#e5e5e5] text-[#555555] hover:bg-[#f5f5f5] transition-colors"
          >
            취소
          </button>
          <button
            onClick={editor.save}
            disabled={!editor.canSave}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-signature text-white hover:brightness-90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {editor.isSaving ? "저장 중..." : "저장"}
          </button>
        </>
      ) : (
        <>
          <button
            onClick={editor.startEdit}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-[#e5e5e5] text-[#555555] hover:bg-[#f5f5f5] transition-colors"
          >
            수정
          </button>
          <button
            onClick={onDelete}
            disabled={isDeleting}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            삭제
          </button>
        </>
      )}
    </div>
  );
}
