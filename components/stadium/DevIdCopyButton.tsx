"use client";

import { useState } from "react";
import type { Place } from "@/lib/stadium/places";

/**
 * 개발 서버에서만 쓰는 도구. 구장 내부 매장을 lib/stadium/spots.ts에 붙여 넣을 줄로
 * 만들어 복사한다. 층·위치는 사람이 채운다. 운영에서는 아무것도 그리지 않는다.
 */
export default function DevIdCopyButton({ places }: { places: Place[] }) {
  const [copied, setCopied] = useState(false);

  if (process.env.NODE_ENV !== "development" || places.length === 0) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={async () => {
        const lines = places.map(
          (place) =>
            `  "${place.id}": { floor: "", side: "" }, // ${place.place_name}`,
        );
        await navigator.clipboard.writeText(lines.join("\n"));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="w-full rounded-xl border border-dashed border-[#d33] py-2.5 text-xs font-semibold text-[#d33]"
    >
      {copied ? "복사됨" : `[개발용] 구장 내부 ${places.length}곳 ID 복사`}
    </button>
  );
}
