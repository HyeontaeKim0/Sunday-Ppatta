/* eslint-disable @next/next/no-img-element -- next/og는 next/image를 쓸 수 없다 */
import { ImageResponse } from "next/og";
import { loadLogo, loadOgFont, OG_SIZE } from "@/lib/og/assets";
import { prisma } from "@/lib/prisma";
import { BOARD_CATEGORY_LABELS } from "@/lib/utils/BoardCategories";

const MAX_TITLE = 48;

/**
 * 사진이 없는 글의 링크 미리보기 카드.
 * 익명 게시판이므로 제목과 분류만 쓰고 작성자 정보는 넣지 않는다.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const [post, font, logo] = await Promise.all([
    prisma.boardPost.findUnique({
      where: { id },
      select: { title: true, category: true },
    }),
    loadOgFont(),
    loadLogo(),
  ]);

  const title = post?.title ?? "야구 팬 커뮤니티";
  const chars = Array.from(title);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "white",
          borderLeft: "28px solid #111111",
          color: "#111111",
          fontFamily: "Black Han Sans",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, color: "#525252" }}>
          {post ? BOARD_CATEGORY_LABELS[post.category] : "커뮤니티"}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 88,
            lineHeight: 1.25,
            wordBreak: "keep-all",
          }}
        >
          {chars.length > MAX_TITLE
            ? `${chars.slice(0, MAX_TITLE).join("")}…`
            : title}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <img src={logo} width={360} height={180} alt="" />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [font] },
  );
}
