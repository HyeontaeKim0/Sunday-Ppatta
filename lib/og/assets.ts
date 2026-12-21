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

async function toDataUrl(path: string): Promise<string> {
  const data = await readFile(join(process.cwd(), path));
  return `data:image/png;base64,${data.toString("base64")}`;
}

export function loadLogo() {
  return toDataUrl("assets/logo/SundayPpatta.png");
}

/** 캐릭터는 next/og가 webp를 읽지 못해 assets/og의 PNG(240×280)를 쓴다. */
export function loadCharacter(code: string) {
  return toDataUrl(`assets/og/${code}.png`);
}
