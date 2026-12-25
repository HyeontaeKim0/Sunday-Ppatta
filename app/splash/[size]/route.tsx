import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SPLASH_SCREENS } from "@/lib/splash";

// 빌드할 때 한 번 만들어 둔다. 목록에 없는 크기는 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SPLASH_SCREENS.map(({ size }) => ({ size }));
}

// assets/splash/screen.png 의 크기
const ART = { width: 852, height: 1485 };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const screen = SPLASH_SCREENS.find((s) => s.size === size);
  if (!screen) return new Response("Not found", { status: 404 });

  const art = await readFile(
    join(process.cwd(), "assets/splash/screen.png"),
    "base64",
  );

  return new ImageResponse(
    // 캐릭터가 양옆에서 잘리지 않게 너비에 맞추고, 아래 구름은 화면 바닥에 붙인다.
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        background: "#ffffff",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse 안에서는 next/image 를 못 쓴다 */}
      <img
        alt=""
        src={`data:image/png;base64,${art}`}
        width={screen.width}
        height={Math.round((screen.width * ART.height) / ART.width)}
      />
    </div>,
    { width: screen.width, height: screen.height },
  );
}
