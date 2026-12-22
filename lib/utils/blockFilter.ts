/**
 * 글 목록·알림에서 차단한 사용자의 것을 빼는 Prisma 조건(User 모델용).
 * 사용 예: where: { author: notBlockedBy(viewerId) }. 비로그인이면 아무것도 빼지 않는다.
 */
export function notBlockedBy(viewerId: string | undefined) {
  return viewerId
    ? { blockedBy: { none: { blockerId: viewerId } } }
    : undefined;
}
