"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BlockedUser = { id: string; displayName: string };

export default function BlockedUsersSection({
  initialBlocks,
}: {
  initialBlocks: BlockedUser[];
}) {
  const router = useRouter();
  const [blocks, setBlocks] = useState(initialBlocks);
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  const handleUnblock = async (id: string) => {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/blocks/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setBlocks((current) => current.filter((block) => block.id !== id));
      router.refresh();
    } catch {
      setError("해제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setPendingId("");
    }
  };

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-[#e5e5e5] bg-white px-6 py-5">
      <h2 className="text-sm font-semibold text-[#737373]">차단한 사용자</h2>
      {blocks.length === 0 ? (
        <p className="text-sm text-[#737373]">차단한 사용자가 없어요.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#e5e5e5]">
          {blocks.map((block) => (
            <li
              key={block.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <span className="min-w-0 truncate text-sm font-semibold text-[#333333]">
                {block.displayName}
              </span>
              <button
                type="button"
                onClick={() => handleUnblock(block.id)}
                disabled={pendingId === block.id}
                className="shrink-0 rounded-lg border border-[#d4d4d4] px-3 py-1 text-xs font-semibold hover:bg-[#f5f5f5] disabled:opacity-40"
              >
                {pendingId === block.id ? "해제 중..." : "차단 해제"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </section>
  );
}
