"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { STADIUMS } from "@/lib/utils/stadiums";

/**
 * 구장먹거리를 고르면 아래에 구장별 필터가 나온다.
 * 후기 글의 태그가 구장 이름이므로, 누르면 그 구장 태그가 붙은 글만 보여 준다.
 */
export default function StadiumFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTag = searchParams.get("tag");
  const rowRef = useRef<HTMLDivElement>(null);

  // 오른쪽 밖에 있는 구장을 고른 채로 들어와도 선택된 칩이 보이게 한다.
  useEffect(() => {
    const active = rowRef.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    const row = rowRef.current;
    if (!active || !row) return;
    row.scrollTo({
      left: active.offsetLeft - (row.clientWidth - active.clientWidth) / 2,
    });
  }, [activeTag]);

  const select = (tag: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tag) params.set("tag", tag);
    else params.delete("tag");
    const query = params.toString();
    router.replace(pathname + (query ? `?${query}` : ""), { scroll: false });
  };

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
      active ? "bg-[#191f28] text-white" : "bg-[#e8eaee] text-[#4e5968]"
    }`;

  return (
    <div
      ref={rowRef}
      className="relative flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide"
    >
      <button
        type="button"
        onClick={() => select(null)}
        aria-pressed={!activeTag}
        className={chip(!activeTag)}
      >
        전체 구장
      </button>
      {STADIUMS.map((stadium) => (
        <button
          key={stadium.id}
          type="button"
          onClick={() => select(stadium.name)}
          aria-pressed={activeTag === stadium.name}
          className={chip(activeTag === stadium.name)}
        >
          {stadium.city}
        </button>
      ))}
    </div>
  );
}
