import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getBoardPosts, createBoardPost } from "@/lib/services/boardService";
import type { CreateBoardPostRequest } from "@/lib/types/BoardData";
import { presentBoardPosts } from "@/lib/utils/boardPresenter";
import {
  normalizeBoardPostBody,
  validateBoardPostBody,
} from "@/lib/validation/boardPost";

// GET /api/board?category=free
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? undefined;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  try {
    const posts = await getBoardPosts(category, undefined, session.user.id);
    return NextResponse.json(presentBoardPosts(posts));
  } catch {
    return NextResponse.json(
      { error: "게시글 목록을 불러오지 못했습니다." },
      { status: 500 },
    );
  }
}

// POST /api/board
export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  if (!session.user.team) {
    return NextResponse.json(
      { error: "응원팀을 먼저 골라주세요." },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as CreateBoardPostRequest;

    const isAdmin = session.user.role === "ADMIN";

    const validationError = validateBoardPostBody(body, {
      allowNotice: isAdmin,
    });
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    if (body.category === "notice" && !isAdmin) {
      return NextResponse.json(
        { error: "공지 카테고리는 관리자만 작성할 수 있습니다." },
        { status: 403 },
      );
    }

    const post = await createBoardPost(
      normalizeBoardPostBody(body),
      session.user.id,
      // 공지는 "운영자" 이름으로 남긴다. 그 밖의 글은 응원팀을 달고 일반 팬처럼 쓴다.
      body.category === "notice" ? null : session.user.team,
    );
    // 생성 결과에는 authorId가 들어 있으므로 그대로 내려보내지 않는다. 화면에는 id만 필요하다.
    return NextResponse.json({ id: post.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "게시글 작성에 실패했습니다." },
      { status: 500 },
    );
  }
}
