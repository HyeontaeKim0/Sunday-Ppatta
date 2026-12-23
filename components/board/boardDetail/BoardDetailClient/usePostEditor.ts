import { useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type { BoardPostDetail } from "@/lib/types/BoardData";

/** 글 수정 모드의 입력값과 저장·취소 동작. */
export function usePostEditor(post: BoardPostDetail) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [category, setCategory] = useState(post.category);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [tags, setTags] = useState<string[]>(post.tags);
  const [images, setImages] = useState<string[]>(post.images ?? []);
  const [tagInput, setTagInput] = useState("");

  const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^#/, "");
      if (newTag && !tags.includes(newTag) && tags.length < 5) {
        setTags([...tags, newTag]);
      }
      setTagInput("");
    }
  };

  const cancel = () => {
    setCategory(post.category);
    setTitle(post.title);
    setContent(post.content);
    setTags(post.tags);
    setImages(post.images ?? []);
    setTagInput("");
    setIsEditing(false);
  };

  const canSave = !isSaving && !!title.trim() && !!content.trim() && !!category;

  const save = async () => {
    if (!title.trim() || !content.trim() || !category) return;
    setIsSaving(true);

    try {
      const res = await fetch(`/api/board/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, title, content, tags, images }),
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

  return {
    isEditing,
    isSaving,
    canSave,
    startEdit: () => setIsEditing(true),
    cancel,
    save,
    category,
    setCategory,
    title,
    setTitle,
    content,
    setContent,
    tags,
    setTags,
    images,
    setImages,
    tagInput,
    setTagInput,
    onTagKeyDown,
  };
}

export type PostEditor = ReturnType<typeof usePostEditor>;
