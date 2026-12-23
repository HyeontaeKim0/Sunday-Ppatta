import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteBoardComment,
  updateBoardComment,
} from "@/lib/services/boardService";
import { validateBoardCommentBody } from "@/lib/validation/boardComment";

// PATCH /api/board/[id]/comments/[commentId] — 내 댓글 내용 수정
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; commentId: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const { id: postId, commentId } = await params;

  const result = validateBoardCommentBody(
    await request.json().catch(() => null),
  );
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const comment = await prisma.boardComment.findUnique({
      where: { id: commentId },
      select: { authorId: true, postId: true, deletedAt: true },
    });

    // 다른 글의 댓글이나 삭제된 댓글은 없는 것으로 취급한다.
    if (!comment || comment.postId !== postId || comment.deletedAt) {
      return NextResponse.json(
        { error: "댓글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    if (comment.authorId !== session.user.id) {
      return NextResponse.json(
        { error: "수정 권한이 없습니다." },
        { status: 403 },
      );
    }

    const updated = await updateBoardComment(commentId, result.content);
    if (!updated) {
      return NextResponse.json(
        { error: "댓글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }
    return NextResponse.json({ content: result.content });
  } catch {
    return NextResponse.json(
      { error: "댓글 수정에 실패했습니다." },
      { status: 500 },
    );
  }
}

// DELETE /api/board/[id]/comments/[commentId]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; commentId: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const { commentId } = await params;

  try {
    const comment = await prisma.boardComment.findUnique({
      where: { id: commentId },
      select: { authorId: true, deletedAt: true },
    });

    if (!comment || comment.deletedAt) {
      return NextResponse.json(
        { error: "댓글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    if (comment.authorId !== session.user.id) {
      return NextResponse.json(
        { error: "삭제 권한이 없습니다." },
        { status: 403 },
      );
    }

    await deleteBoardComment(commentId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "댓글 삭제에 실패했습니다." },
      { status: 500 },
    );
  }
}
