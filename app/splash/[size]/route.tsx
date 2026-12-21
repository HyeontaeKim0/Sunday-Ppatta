/* eslint-disable @next/next/no-img-element -- next/og는 next/image를 쓸 수 없다 */
import { ImageResponse } from "next/og";
import { loadLogo } from "@/lib/og/assets";
import { SPLASH_SCREENS } from "@/lib/splash";

// 빌드할 때 한 번 만들어 둔다. 목록에 없는 크기는 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SPLASH_SCREENS.map(({ size }) => ({ size }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const screen = SPLASH_SCREENS.find((s) => s.size === size);
  if (!screen) return new Response("Not found", { status: 404 });

  // 그림 비율 4:5, 화면 너비의 절반
  const logoWidth = Math.round(screen.width * 0.5);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
        }}
      >
        <img
          src={await loadLogo()}
          width={logoWidth}
          height={Math.round(logoWidth * 1.25)}
          alt=""
        />
      </div>
    ),
    { width: screen.width, height: screen.height },
  );
}
