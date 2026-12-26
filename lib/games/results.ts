import { prisma } from "@/lib/prisma";

export type StoredResult = {
  /** YYYY-MM-DD (KST) */
  date: string;
  /** HH:MM (KST) */
  time: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
};

/** 저장해 둔 결과. 읽지 못해도 일정은 보여야 하므로 빈 목록을 돌려준다. */
export async function getStoredResults(): Promise<StoredResult[]> {
  try {
    return await prisma.gameResult.findMany({
      select: {
        date: true,
        time: true,
        home: true,
        away: true,
        homeScore: true,
        awayScore: true,
        status: true,
      },
    });
  } catch (error) {
    console.error("경기 결과를 읽지 못했습니다.", error);
    return [];
  }
}
