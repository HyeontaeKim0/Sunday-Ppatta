"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("권한이 없습니다.");
  }
}

/** 신고된 글·댓글을 삭제한다. 신고 기록은 글·댓글과 함께 지워진다(연쇄 삭제). */
export async function deleteReportedContentAction(reportId: string) {
  await requireAdmin();
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: { postId: true, commentId: true },
  });
  if (!report) return;

  if (report.postId) {
    await prisma.boardPost.delete({ where: { id: report.postId } });
  } else if (report.commentId) {
    await prisma.boardComment.delete({ where: { id: report.commentId } });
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
