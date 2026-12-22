/** 신고 사유. 이용약관 제6조(금지 행위)와 맞춘다. */
export const REPORT_REASONS = {
  abuse: "욕설·혐오·비방",
  spam: "스팸·광고",
  sexual: "음란하거나 불쾌한 내용",
  privacy: "개인정보 노출",
  illegal: "암표·사기 등 불법 거래",
  other: "기타",
} as const;

export type ReportReason = keyof typeof REPORT_REASONS;

export const REPORT_DETAIL_MAX = 300;

export function isReportReason(value: unknown): value is ReportReason {
  return typeof value === "string" && value in REPORT_REASONS;
}
