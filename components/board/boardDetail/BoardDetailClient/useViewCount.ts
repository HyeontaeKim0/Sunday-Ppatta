import { useEffect, useState } from "react";

/** 작성자가 아닌 사람이 글을 열면 조회수를 올리고, 서버가 돌려준 값을 보여 준다. */
export function useViewCount(
  postId: string,
  initial: number,
  isAuthor: boolean,
) {
  const [viewCount, setViewCount] = useState(initial);

  useEffect(() => {
    if (isAuthor) return;

    const controller = new AbortController();
    fetch(`/api/board/${postId}/view`, {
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
  }, [postId, isAuthor]);

  return viewCount;
}
