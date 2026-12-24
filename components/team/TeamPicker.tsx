"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { saveTeam } from "@/app/team/actions";
import { TEAMS } from "@/lib/utils/teams";

export default function TeamPicker({
  selected,
  next = "/home",
}: {
  selected?: string;
  next?: string;
}) {
  const router = useRouter();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleSelect = (code: string) => {
    setError("");
    startTransition(async () => {
      try {
        await saveTeam(code);
        await update(); // 상단의 익명 이름이 바로 바뀌도록 세션을 다시 읽는다.
        router.push(next);
        router.refresh();
      } catch {
        setError("저장하지 못했습니다. 다시 시도해주세요.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {TEAMS.map((team) => (
          <button
            key={team.code}
            type="button"
            disabled={isPending}
            aria-pressed={selected === team.code}
            onClick={() => handleSelect(team.code)}
            // 선택한 팀은 그 팀 색으로 표시한다. hover는 --team-color로 같은 색을 쓴다.
            style={
              {
                "--team-color": team.color,
                borderColor: selected === team.code ? team.color : undefined,
              } as React.CSSProperties
            }
            className={`flex flex-col items-center overflow-hidden rounded-lg border-2 bg-white transition-colors cursor-pointer disabled:opacity-50 ${
              selected === team.code
                ? ""
                : "border-[#d4d4d4] hover:border-(--team-color)"
            }`}
          >
            <span className="flex w-full justify-center px-3 pt-4 pb-3">
              <Image
                src={`/characters/${team.code}-full.png`}
                alt=""
                width={300}
                height={340}
                unoptimized
                loading="eager"
                className="h-28 w-full object-contain object-bottom"
              />
            </span>
            <span
              style={
                selected === team.code
                  ? { backgroundColor: team.color }
                  : undefined
              }
              className={`w-full py-2 text-sm font-bold ${
                selected === team.code ? "text-white" : "text-[#111111]"
              }`}
            >
              {team.name}
            </span>
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
