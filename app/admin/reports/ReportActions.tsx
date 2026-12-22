"use client";

import { useTransition } from "react";
import {
  deleteReportedContentAction,
  dismissReportAction,
} from "@/lib/admin/reportActions";

export function ReportActions({ reportId }: { reportId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        disabled={isPending}
        onClick={() => {
          if (!confirm("신고된 내용을 삭제할까요? 되돌릴 수 없어요.")) return;
          startTransition(() => deleteReportedContentAction(reportId));
        }}
        className="rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50 disabled:opacity-40"
      >
        내용 삭제
      </button>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => dismissReportAction(reportId))}
        className="rounded px-2 py-1 text-xs text-neutral-500 hover:bg-neutral-100 disabled:opacity-40"
      >
        문제 없음
      </button>
    </div>
  );
}
