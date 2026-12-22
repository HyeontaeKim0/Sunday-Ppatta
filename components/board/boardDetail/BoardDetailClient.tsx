"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";
import type { BoardPostDetail } from "@/lib/types/BoardData";
import ProfileAvatar from "@/components/team/ProfileAvatar";
import { ToggleButton } from "@heroui/react";
import DeleteConfirmModal, {
  useOverlayState,
} from "@/components/common/DeleteConfirmModal";
import PostImagePicker from "@/components/board/PostImagePicker";
import PostImageGallery from "@/components/board/PostImageGallery";
import { useAuthGate } from "@/components/board/useAuthGate";
import formatDate from "@/lib/utils/formatDate";
import ReportBlockButton from "@/components/moderation/ReportBlockButton";
import ShareButton from "@/components/share/ShareButton";

interface BoardDetailClientProps {
  post: BoardPostDetail;
  currentUserId?: string;
  hasTeam?: boolean;
  isLiked?: boolean;
}

export default function BoardDetailClient({
  post,
  currentUserId,
  hasTeam = false,
  isLiked: initialIsLiked = false,
}: BoardDetailClientProps) {
  const router = useRouter();
  const { ensure, loginModal } = useAuthGate({ currentUserId, hasTeam });
  const deleteModalState = useOverlayState();
  const isAuthor = post.isMine;

  const [viewCount, setViewCount] = useState(post.viewCount);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isLikePending, setIsLikePending] = useState(false);

  useEffect(() => {
    if (isAuthor) return;

    const controller = new AbortController();
    fetch(`/api/board/${post.id}/view`, {
      method: "POST",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { viewCount?: number } | null) => {
        if (data?.viewCount != null) {
          setViewCount(data.viewCount);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [post.id, isAuthor]);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editCategory, setEditCategory] = useState(post.category);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editContent, setEditContent] = useState(post.content);
  const [editTags, setEditTags] = useState<string[]>(post.tags);
  const [editImages, setEditImages] = useState<string[]>(post.images ?? []);
  const [tagInput, setTagInput] = useState("");

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^#/, "");
      if (newTag && !editTags.includes(newTag) && editTags.length < 5) {
        setEditTags([...editTags, newTag]);
      }
      setTagInput("");
    }
  };

  const handleCancelEdit = () => {
    setEditCategory(post.category);
    setEditTitle(post.title);
    setEditContent(post.content);
    setEditTags(post.tags);
    setEditImages(post.images ?? []);
    setTagInput("");
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!editTitle.trim() || !editContent.trim() || !editCategory) return;
    setIsSaving(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: editCategory,
          title: editTitle,
          content: editContent,
          tags: editTags,
          images: editImages,
        }),
      });

      if (res.ok) {
        setIsEditing(false);
        router.refresh();
      } else {
        const { error } = await res.json();
        alert(error ?? "수정에 실패했습니다.");
      }
    } catch {
      alert("수정 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleLike = async () => {
    if (!ensure()) return;
    if (isLikePending) return;

    setIsLikePending(true);
    try {
      const res = await fetch(`/api/board/${post.id}/like`, { method: "POST" });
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

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        deleteModalState.close();
        router.push("/board");
        router.refresh();
      } else {
        const { error } = await res.json();
        alert(error ?? "삭제에 실패했습니다.");
      }
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="flex flex-col bg-white rounded-lg border border-[#e5e5e5] px-4 py-5 md:px-8 md:py-8 gap-5 md:gap-6">
      {/* 헤더 영역 */}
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
                      onClick={() => setEditCategory(key)}
                      className={`px-3 py-1 rounded-sm text-xs font-semibold border transition-colors ${
                        editCategory === key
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
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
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
              {post.comments.length}
            </span>
          </div>
        </div>
      </div>

      {/* 본문 */}
      {isEditing ? (
        <div className="flex flex-col gap-4">
          <PostImagePicker images={editImages} onChange={setEditImages} />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={3000}
            rows={14}
            placeholder="내용을 입력해주세요"
            className="w-full border border-[#e5e5e5] rounded-lg px-4 py-3 text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none focus:border-signature transition-colors resize-none leading-relaxed"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="text-sm text-[#111111] leading-7 whitespace-pre-wrap">
            {post.content}
          </div>
          <PostImageGallery images={post.images ?? []} />
        </div>
      )}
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
        <ShareButton title={post.title} />
      </div>
      {/* 작성자 버튼 */}
      {isAuthor && (
        <div className="flex gap-2 shrink-0 justify-end">
          {isEditing ? (
            <>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-[#e5e5e5] text-[#555555] hover:bg-[#f5f5f5] transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                disabled={
                  isSaving ||
                  !editTitle.trim() ||
                  !editContent.trim() ||
                  !editCategory
                }
                className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-signature text-white hover:brightness-90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSaving ? "저장 중..." : "저장"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-[#e5e5e5] text-[#555555] hover:bg-[#f5f5f5] transition-colors"
              >
                수정
              </button>
              <button
                onClick={deleteModalState.open}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                삭제
              </button>
            </>
          )}
        </div>
      )}

      {/* 태그 */}
      {isEditing ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 border border-[#e5e5e5] rounded-lg px-4 py-3 min-h-[48px] focus-within:border-signature transition-colors">
            {editTags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs text-[#333333] bg-[#f5f5f5] rounded-sm px-3 py-1"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => setEditTags(editTags.filter((t) => t !== tag))}
                  className="ml-1 text-[#333333] hover:text-red-400 transition-colors leading-none"
                >
                  ×
                </button>
              </span>
            ))}
            {editTags.length < 5 && (
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={
                  editTags.length === 0 ? "#태그 입력 (Enter로 추가)" : ""
                }
                className="flex-1 min-w-[120px] text-sm text-[#111111] placeholder-[#a3a3a3] focus:outline-none bg-transparent"
              />
            )}
          </div>
          <p className="text-xs text-[#737373]">
            최대 5개, Enter 또는 쉼표로 추가
          </p>
        </div>
      ) : (
        post.tags.length > 0 && (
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
        )
      )}
      {!isAuthor && !isEditing && post.author.role !== "ADMIN" && (
        <div className="flex justify-end">
          <ReportBlockButton postId={post.id} currentUserId={currentUserId} />
        </div>
      )}
      <DeleteConfirmModal
        state={deleteModalState}
        title="게시글을 삭제하시겠어요?"
        description="삭제한 게시글은 복구할 수 없습니다."
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
      {loginModal}
    </article>
  );
}
