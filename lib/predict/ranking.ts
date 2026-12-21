import { TEAMS } from "@/lib/utils/teams";

/**
 * 순위 예언을 주소에 담는 형식: 1위부터 10위까지 팀 번호(TEAMS 순서, 0~9) 10자리.
 * 번호가 곧 저장 형식이므로 TEAMS의 순서를 바꾸지 않는다.
 */
export function encodeRanking(codes: string[]): string {
  return codes.map((code) => TEAMS.findIndex((t) => t.code === code)).join("");
}

/** 10팀이 한 번씩 들어 있지 않으면 null */
export function parseRanking(value: string) {
  if (!/^\d{10}$/.test(value) || new Set(value).size !== 10) return null;
  return Array.from(value, (digit) => TEAMS[Number(digit)]);
}
