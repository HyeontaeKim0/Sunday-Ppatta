"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import { prisma } from "@/lib/prisma";
import { deleteBoardComment } from "@/lib/services/boardService";
import { deletePostAndImages } from "@/lib/services/deletionService";

/** 신고된 글·댓글을 삭제한다. 글은 신고 기록과 함께 지워진다(연쇄 삭제). 답글이 달린 댓글은 "삭제된 댓글"로 남고 신고는 처리됨으로 닫힌다. */
export async function deleteReportedContentAction(reportId: string) {
  await requireAdmin();
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: { postId: true, commentId: true },
  });
  if (!report) return;

  if (report.postId) {
    await deletePostAndImages(report.postId);
  } else if (report.commentId) {
    await deleteBoardComment(report.commentId);
  }
  revalidatePath("/admin/reports");
}

/** 문제 없다고 보고 신고를 닫는다. 같은 글·댓글에 대한 다른 신고도 함께 닫는다. */
export async function dismissReportAction(reportId: string) {
  await requireAdmin();
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: { postId: true, commentId: true },
  });
  if (!report) return;

  await prisma.report.updateMany({
    where: report.postId
      ? { postId: report.postId, status: "OPEN" }
      : { commentId: report.commentId, status: "OPEN" },
    data: { status: "DISMISSED", resolvedAt: new Date() },
  });
  revalidatePath("/admin/reports");
}
