import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDisplayName } from "@/lib/utils/anonymousName";
import type { ReportReason } from "@/lib/utils/reportReasons";
import type { ContentTarget } from "@/lib/validation/moderation";

export type ModerationResult =
  | { ok: true }
  | { ok: false; status: 400 | 404; error: string };

const authorSelect = {
  authorId: true,
  authorTeam: true,
  author: { select: { role: true } },
} as const;
const commentSelect = { ...authorSelect, deletedAt: true } as const;

/**
 * 글·댓글의 작성자. 없는 글·댓글이면 null. 작성자 id는 서버 안에서만 쓴다.
 * isOperator: 공지·자동 글처럼 팀 없이 쓴 관리자 글(팀을 달고 쓴 관리자 글은 일반 팬과 같다).
 */
async function findContentAuthor(target: ContentTarget) {
  const found = target.postId
    ? await prisma.boardPost.findUnique({
        where: { id: target.postId },
        select: authorSelect,
      })
    : await prisma.boardComment.findUnique({
        where: { id: target.commentId },
        select: commentSelect,
      });
  if (!found) return null;
  // 삭제된 댓글은 없는 것으로 본다(신고·차단 불가).
  if ("deletedAt" in found && found.deletedAt) return null;

  return {
    authorId: found.authorId,
    isOperator: found.author.role === "ADMIN" && !found.authorTeam,
  };
}

const OPERATOR_ERROR = "운영자가 쓴 글은 신고하거나 차단할 수 없어요.";

function isUniqueViolation(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function createReport(input: {
  reporterId: string;
  target: ContentTarget;
  reason: ReportReason;
  detail: string | null;
}): Promise<ModerationResult> {
  const author = await findContentAuthor(input.target);
  if (!author) {
    return { ok: false, status: 404, error: "이미 삭제된 글이에요." };
  }
  if (author.authorId === input.reporterId) {
    return { ok: false, status: 400, error: "내가 쓴 글은 신고할 수 없어요." };
  }
  if (author.isOperator) {
    return { ok: false, status: 400, error: OPERATOR_ERROR };
  }

  try {
    await prisma.report.create({
      data: {
        reporterId: input.reporterId,
        postId: input.target.postId,
        commentId: input.target.commentId,
        reason: input.reason,
        detail: input.detail,
      },
    });
  } catch (error) {
    // 같은 글을 다시 신고하면 이미 접수된 것으로 본다.
    if (!isUniqueViolation(error)) throw error;
  }
  return { ok: true };
}

/** 글·댓글의 작성자를 차단한다. 클라이언트는 작성자 id를 모르므로 글·댓글 id로 지정한다. */
export async function blockAuthorOf(input: {
  blockerId: string;
  target: ContentTarget;
}): Promise<ModerationResult> {
  const author = await findContentAuthor(input.target);
  if (!author) {
    return { ok: false, status: 404, error: "이미 삭제된 글이에요." };
  }
  if (author.authorId === input.blockerId) {
    return { ok: false, status: 400, error: "나 자신은 차단할 수 없어요." };
  }
  if (author.isOperator) {
    return { ok: false, status: 400, error: OPERATOR_ERROR };
  }

  try {
    await prisma.userBlock.create({
      data: { blockerId: input.blockerId, blockedId: author.authorId },
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }
  return { ok: true };
}

/** 내가 차단한 사용자 id 목록(서버 안에서만 사용). */
export async function getBlockedUserIds(viewerId: string): Promise<string[]> {
  const blocks = await prisma.userBlock.findMany({
    where: { blockerId: viewerId },
    select: { blockedId: true },
  });
  return blocks.map((block) => block.blockedId);
}

/** 차단 목록 화면용. 상대의 계정 id 대신 차단 기록 id와 익명 이름만 내려준다. */
export async function listBlocks(viewerId: string) {
  const blocks = await prisma.userBlock.findMany({
    where: { blockerId: viewerId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      blocked: { select: { id: true, role: true, team: true } },
    },
  });

  return blocks.map((block) => ({
    id: block.id,
    createdAt: block.createdAt,
    displayName: getDisplayName({
      userId: block.blocked.id,
      role: block.blocked.role,
      team: block.blocked.team,
    }),
  }));
}

/** 본인의 차단만 해제할 수 있다. */
export async function unblock(viewerId: string, blockId: string): Promise<boolean> {
  const { count } = await prisma.userBlock.deleteMany({
    where: { id: blockId, blockerId: viewerId },
  });
  return count > 0;
}
