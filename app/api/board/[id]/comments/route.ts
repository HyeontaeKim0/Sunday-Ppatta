import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  createBoardComment,
  getBoardCommentParent,
  getBoardPostAuthorId,
} from "@/lib/services/boardService";
import { presentBoardComments } from "@/lib/utils/boardPresenter";
import { createCommentNotifications } from "@/lib/services/notificationService";
import {
  MAX_COMMENT_DEPTH,
  validateBoardCommentBody,
} from "@/lib/validation/boardComment";

// POST /api/board/[id]/comments
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  if (!session.user.team) {
    return NextResponse.json(
      { error: "응원팀을 먼저 골라주세요." },
      { status: 403 },
    );
  }

  const { id: postId } = await params;

  try {
    const body: unknown = await request.json().catch(() => null);

    const result = validateBoardCommentBody(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    const { content, parentId } = result;

    const postAuthorId = await getBoardPostAuthorId(postId);
    if (!postAuthorId) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    let depth = 0;
    if (parentId) {
      const parent = await getBoardCommentParent(parentId);
      // 다른 글의 댓글은 없는 것으로 취급한다.
      if (!parent || parent.postId !== postId || parent.deletedAt) {
        return NextResponse.json(
          { error: "답글을 달 댓글을 찾을 수 없습니다." },
          { status: 404 },
        );
      }
      if (parent.depth >= MAX_COMMENT_DEPTH) {
        return NextResponse.json(
          { error: "더 이상 답글을 달 수 없습니다." },
          { status: 400 },
        );
      }
      depth = parent.depth + 1;
    }

    const comment = await createBoardComment({
      postId,
      authorId: session.user.id,
      authorTeam: session.user.team,
      content,
      parentId,
      depth,
    });

    try {
      await createCommentNotifications({
        postId,
        commentId: comment.id,
        authorId: session.user.id,
        parentId,
      });
    } catch (notificationError) {
      console.error("댓글 알림 생성 실패:", notificationError);
    }

    const [presented] = presentBoardComments([comment], {
      viewerId: session.user.id,
      postAuthorId,
      likedIds: new Set<string>(),
    });

    return NextResponse.json(presented, { status: 201 });
  } catch (error) {
    console.error("댓글 작성 실패:", error);
    return NextResponse.json(
      { error: "댓글 작성에 실패했습니다." },
      { status: 500 },
    );
  }
}
