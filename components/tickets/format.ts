import { findTeam } from "@/lib/utils/teams";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const shortName = (code: string) => findTeam(code)?.short ?? code;
export const weekday = (date: string) =>
  WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
/** 2027-03-20 → 2027.03.20 (토) */
export const longDate = (date: string) =>
  `${date.replaceAll("-", ".")} (${weekday(date)})`;
