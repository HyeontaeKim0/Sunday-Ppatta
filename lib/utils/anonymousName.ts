import type { Role } from "@prisma/client";
import { findTeam } from "@/lib/utils/teams";

/**
 * userId를 기반으로 결정론적인 익명 닉네임을 생성합니다.
 * 번호는 userId로 정해지고, 호칭은 응원팀을 따릅니다. (예: "지나가는 사자 1234")
 * 팀 정보가 없는 경우(예전 글 등)는 "지나가는 팬 XXXX"입니다.
 */
/** 공지·자동 글을 쓴 운영자의 표시 이름 */
export const OPERATOR_NAME = "운영자";

export function getAnonymousName(userId: string, team?: string | null): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  const num = (hash % 9000) + 1000; // 1000 ~ 9999
  return `지나가는 ${findTeam(team)?.mascot ?? "팬"} ${num}`;
}

export function getDisplayName(options: {
  userId: string;
  role?: Role | null;
  nickname?: string | null;
  team?: string | null;
}): string {
  // 관리자도 응원팀을 달고 쓴 글·댓글은 일반 팬처럼 보인다. 공지·자동 글은 팀이 없어 "운영자"로 남는다.
  if (options.role === "ADMIN" && !options.team) return OPERATOR_NAME;
  if (options.nickname) return options.nickname;
  return getAnonymousName(options.userId, options.team);
}
