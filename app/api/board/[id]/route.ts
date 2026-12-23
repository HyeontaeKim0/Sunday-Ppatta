import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getBoardPostById, updateBoardPost } from "@/lib/services/boardService";
import { deletePostAndImages } from "@/lib/services/deletionService";
import type { CreateBoardPostRequest } from "@/lib/types/BoardData";
import { presentBoardPost } from "@/lib/utils/boardPresenter";
import {
  normalizeBoardPostBody,
  validateBoardPostBody,
} from "@/lib/validation/boardPost";

// PATCH /api/board/[id]
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const { id } = await params;

  try {
    const post = await getBoardPostById(id);

    if (!post) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    if (post.author.id !== session.user.id) {
      return NextResponse.json(
        { error: "수정 권한이 없습니다." },
        { status: 403 },
      );
    }

    const body = (await request.json()) as CreateBoardPostRequest;

    // 공지는 관리자만 쓰고 고칠 수 있다(작성할 때와 같은 규칙).
    const validationError = validateBoardPostBody(body, {
      allowNotice: session.user.role === "ADMIN",
    });
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const updated = await updateBoardPost(id, normalizeBoardPostBody(body));
    return NextResponse.json(presentBoardPost(updated, session.user.id));
  } catch {
    return NextResponse.json(
      { error: "게시글 수정에 실패했습니다." },
      { status: 500 },
    );
  }
}

// DELETE /api/board/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const { id } = await params;

  try {
    const post = await getBoardPostById(id);

    if (!post) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    if (post.author.id !== session.user.id) {
      return NextResponse.json(
        { error: "삭제 권한이 없습니다." },
        { status: 403 },
      );
    }

    await deletePostAndImages(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "게시글 삭제에 실패했습니다." },
      { status: 500 },
    );
  }
}
