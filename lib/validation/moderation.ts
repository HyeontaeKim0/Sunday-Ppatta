import {
  isReportReason,
  REPORT_DETAIL_MAX,
  type ReportReason,
} from "@/lib/utils/reportReasons";

export type ContentTarget =
  | { postId: string; commentId?: undefined }
  | { commentId: string; postId?: undefined };

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function asId(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 && value.length <= 64
    ? value
    : null;
}

/** 글이나 댓글 중 정확히 하나를 가리켜야 한다. */
export function parseTarget(body: unknown): Parsed<ContentTarget> {
  const record = (body ?? {}) as Record<string, unknown>;
  const postId = asId(record.postId);
  const commentId = asId(record.commentId);

  if (postId && !commentId) return { ok: true, value: { postId } };
  if (commentId && !postId) return { ok: true, value: { commentId } };
  return { ok: false, error: "글 또는 댓글 중 하나를 지정해 주세요." };
}

export function parseReport(
  body: unknown,
): Parsed<{ target: ContentTarget; reason: ReportReason; detail: string | null }> {
  const target = parseTarget(body);
  if (!target.ok) return target;

  const record = body as Record<string, unknown>;
  if (!isReportReason(record.reason)) {
    return { ok: false, error: "신고 사유를 선택해 주세요." };
  }

  const detail =
    typeof record.detail === "string" ? record.detail.trim() : "";
  if (detail.length > REPORT_DETAIL_MAX) {
    return {
      ok: false,
      error: `자세한 내용은 ${REPORT_DETAIL_MAX}자 이하로 적어 주세요.`,
    };
  }

  return {
    ok: true,
    value: {
      target: target.value,
      reason: record.reason,
      detail: detail || null,
    },
  };
}
