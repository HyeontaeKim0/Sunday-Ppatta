import { useState, type KeyboardEvent } from "react";
import { addTag } from "@/lib/utils/postTags";

/** 글쓰기 입력값(제목·본문·태그·사진)과 태그 입력 동작. */
export function usePostDraft(initialTags: string[] = []) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      setTags(addTag(tags, tagInput));
      setTagInput("");
    }
  };

  return {
    title,
    setTitle,
    content,
    setContent,
    tags,
    removeTag: (tag: string) => setTags(tags.filter((t) => t !== tag)),
    tagInput,
    setTagInput,
    onTagKeyDown,
    images,
    setImages,
  };
}

export type PostDraft = ReturnType<typeof usePostDraft>;
