/** OG 이미지(next/og)에서 쓰는 글꼴과 그림. 서버 전용. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { OG_SIZE } from "@/lib/og/size";

export { OG_SIZE };

export async function loadOgFont() {
  return {
    name: "Black Han Sans",
    data: await readFile(
      join(process.cwd(), "assets/fonts/BlackHanSans-Regular.ttf"),
    ),
    weight: 400 as const,
    style: "normal" as const,
  };
}

/** 임시 글자 로고 색. globals.css 의 --brand 와 같게 유지한다. */
export const BRAND_COLOR = "#333d4b";
