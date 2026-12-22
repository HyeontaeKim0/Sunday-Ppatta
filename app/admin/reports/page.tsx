import Link from "next/link";
import { prisma } from "@/lib/prisma";
import formatRelativeTime from "@/lib/utils/FormatRelativeTime";
import { REPORT_REASONS, type ReportReason } from "@/lib/utils/reportReasons";
import { ReportActions } from "./ReportActions";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const reports = await prisma.report.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "asc" },
    include: {
      post: { select: { id: true, title: true, content: true } },
      comment: { select: { content: true, postId: true } },
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-neutral-800">신고 관리</h1>
        <span className="text-sm text-neutral-400">
          처리 대기 {reports.length}건 · 접수 후 24시간 안에 확인해 주세요
        </span>
      </div>

      {reports.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-400">
          처리할 신고가 없어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reports.map((report) => {
            const href = report.post
              ? `/board/${report.post.id}`
              : report.comment
                ? `/board/${report.comment.postId}#comment-${report.commentId}`
                : null;

            return (
              <li
                key={report.id}
                className="rounded-xl border border-neutral-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded bg-red-50 px-2 py-0.5 font-semibold text-red-600">
                      {REPORT_REASONS[report.reason as ReportReason] ??
                        report.reason}
                    </span>
                    <span className="text-neutral-400">
                      {report.post ? "글" : "댓글"} · {formatRelativeTime(report.createdAt)}
                    </span>
                  </div>
                  <ReportActions reportId={report.id} />
                </div>
                {report.post && (
                  <p className="mt-2 text-sm font-semibold text-neutral-800">
                    {report.post.title}
                  </p>
                )}
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-neutral-600">
                  {report.post?.content ?? report.comment?.content}
                </p>
                {report.detail && (
                  <p className="mt-2 rounded bg-neutral-50 px-3 py-2 text-xs text-neutral-500">
                    신고 내용: {report.detail}
                  </p>
                )}
                {href && (
                  <Link
                    href={href}
                    target="_blank"
                    className="mt-2 inline-block text-xs text-neutral-400 underline"
                  >
                    원문 보기
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
