/** 로그인 뒤 돌아갈 주소. 이 사이트 안의 경로만 허용하고, 그 밖의 값은 기본 주소로 바꾼다. */
export function safeNextPath(next: string | null | undefined, fallback = "/home"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback;
  }
  return next;
}
