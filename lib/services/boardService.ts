import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CreateBoardPostRequest } from "@/lib/types/BoardData";
import { notBlockedBy } from "@/lib/utils/blockFilter";
import { getTodayKST } from "@/lib/utils/kstDate";
import {
  buildAnonymousViewerKey,
  buildUserViewerKey,
} from "@/lib/viewTracking";

export type BoardPostLikeResult = {
  liked: boolean;
  likeCount: number;
};

export type BoardCommentLikeResult = {
  liked: boolean;
  commentLikeCount: number;
};

/** viewerId를 주면 그 사람이 차단한 사용자의 글은 뺀다. */
export async function getBoardPosts(
  category?: string,
  tag?: string,
  viewerId?: string,
) {
  return prisma.boardPost.findMany({
    where: {
      ...(category ? { category } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(viewerId ? { author: notBlockedBy(viewerId) } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: authorSelect },
      _count: { select: { comments: true } },
    },
  });
}

export async function getHotBoardPosts(limit = 50, viewerId?: string) {
  const viewedOn = getTodayKST();

  const groups = await prisma.boardPostView.groupBy({
    by: ["postId"],
    where: { viewedOn },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: limit,
  });

  if (groups.length === 0) {
    return [];
  }

  const todayViewCountByPostId = new Map(
    groups.map((g) => [g.postId, g._count.id]),
  );
  const postIds = groups.map((g) => g.postId);

  const posts = await prisma.boardPost.findMany({
    where: {
      id: { in: postIds },
      ...(viewerId ? { author: notBlockedBy(viewerId) } : {}),
    },
    include: {
      author: { select: authorSelect },
      _count: { select: { comments: true } },
    },
  });

  const postById = new Map(posts.map((p) => [p.id, p]));

  return postIds.flatMap((id) => {
    const post = postById.get(id);
    const todayViewCount = todayViewCountByPostId.get(id);
    if (!post || todayViewCount == null) {
      return [];
    }
    return [{ ...post, todayViewCount }];
  });
}

// 익명 게시판이므로 실명(name)·프로필 사진(image) 등 개인 식별 정보는 조회하지 않는다.
const authorSelect = { id: true, role: true } as const;

export type BoardPostViewResult = {
  counted: boolean;
  viewCount: number;
};

export async function recordBoardPostView(
  postId: string,
  options: { userId?: string; anonymousViewerId: string },
): Promise<BoardPostViewResult | null> {
  const post = await prisma.boardPost.findUnique({
    where: { id: postId },
    select: { authorId: true, viewCount: true },
  });

  if (!post) {
    return null;
  }

  if (options.userId && options.userId === post.authorId) {
    return { counted: false, viewCount: post.viewCount };
  }

  const userKey = options.userId
    ? buildUserViewerKey(options.userId)
    : null;
  const anonKey = buildAnonymousViewerKey(options.anonymousViewerId);
  const viewedOn = getTodayKST();
  const viewerKeys = userKey ? [userKey, anonKey] : [anonKey];

  return prisma.$transaction(async (tx) => {
    const todayView = await tx.boardPostView.findFirst({
      where: { postId, viewedOn, viewerKey: { in: viewerKeys } },
      select: { id: true, viewerKey: true },
    });

    if (todayView) {
      if (userKey && todayView.viewerKey === anonKey) {
        await tx.boardPostView.update({
          where: { id: todayView.id },
          data: { viewerKey: userKey },
        });
      }
      const current = await tx.boardPost.findUniqueOrThrow({
        where: { id: postId },
        select: { viewCount: true },
      });
      return { counted: false, viewCount: current.viewCount };
    }

    const everViewed = await tx.boardPostView.findFirst({
      where: { postId, viewerKey: { in: viewerKeys } },
      select: { id: true },
    });

    const viewerKey = userKey ?? anonKey;

    try {
      await tx.boardPostView.create({
        data: { postId, viewerKey, viewedOn },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const current = await tx.boardPost.findUniqueOrThrow({
          where: { id: postId },
          select: { viewCount: true },
        });
        return { counted: false, viewCount: current.viewCount };
      }
      throw error;
    }

    if (!everViewed) {
      const updated = await tx.boardPost.update({
        where: { id: postId },
        data: { viewCount: { increment: 1 } },
        select: { viewCount: true },
      });
      return { counted: true, viewCount: updated.viewCount };
    }

    return { counted: false, viewCount: post.viewCount };
  });
}

function isUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function isBoardPostLikedByUser(
  postId: string,
  userId: string,
): Promise<boolean> {
  const like = await prisma.boardPostLike.findUnique({
    where: { postId_userId: { postId, userId } },
    select: { id: true },
  });
  return like !== null;
}

export async function likeBoardPost(
  postId: string,
  userId: string,
): Promise<BoardPostLikeResult> {
  return prisma.$transaction(async (tx) => {
    try {
      await tx.boardPostLike.create({
        data: { postId, userId },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const post = await tx.boardPost.findUniqueOrThrow({
          where: { id: postId },
          select: { likeCount: true },
        });
        return { liked: true, likeCount: post.likeCount };
      }
      throw error;
    }

    const post = await tx.boardPost.update({
      where: { id: postId },
      data: { likeCount: { increment: 1 } },
      select: { likeCount: true },
    });

    return { liked: true, likeCount: post.likeCount };
  });
}

export async function unlikeBoardPost(
  postId: string,
  userId: string,
): Promise<BoardPostLikeResult> {
  return prisma.$transaction(async (tx) => {
    const deleted = await tx.boardPostLike.deleteMany({
      where: { postId, userId },
    });

    if (deleted.count === 0) {
      const post = await tx.boardPost.findUniqueOrThrow({
        where: { id: postId },
        select: { likeCount: true },
      });
      return { liked: false, likeCount: post.likeCount };
    }

    const post = await tx.boardPost.update({
      where: { id: postId },
      data: { likeCount: { decrement: 1 } },
      select: { likeCount: true },
    });

    return { liked: false, likeCount: post.likeCount };
  });
}

export async function toggleBoardPostLike(
  postId: string,
  userId: string,
): Promise<BoardPostLikeResult> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.boardPostLike.findUnique({
      where: { postId_userId: { postId, userId } },
      select: { id: true },
    });

    if (existing) {
      await tx.boardPostLike.delete({ where: { id: existing.id } });
      const post = await tx.boardPost.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } },
        select: { likeCount: true },
      });
      return { liked: false, likeCount: post.likeCount };
    }

    try {
      await tx.boardPostLike.create({ data: { postId, userId } });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const post = await tx.boardPost.findUniqueOrThrow({
          where: { id: postId },
          select: { likeCount: true },
        });
        return { liked: true, likeCount: post.likeCount };
      }
      throw error;
    }

    const post = await tx.boardPost.update({
      where: { id: postId },
      data: { likeCount: { increment: 1 } },
      select: { likeCount: true },
    });

    return { liked: true, likeCount: post.likeCount };
  });
}

export async function getBoardPostById(id: string) {
  return prisma.boardPost.findUnique({
    where: { id },
    include: {
      author: { select: authorSelect },
      comments: {
        where: { parentId: null }, // 최상위 댓글만
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: authorSelect },
          replies: {
            orderBy: { createdAt: "asc" },
            include: {
              author: { select: authorSelect },
              replies: {
                orderBy: { createdAt: "asc" },
                include: {
                  author: { select: authorSelect },
                  replies: { select: { id: true } }, // 더 깊은 depth 차단용 (빈 배열 보장)
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function createBoardPost(
  data: CreateBoardPostRequest,
  authorId: string,
  authorTeam: string | null,
) {
  return prisma.boardPost.create({
    data: {
      category: data.category,
      title: data.title,
      content: data.content,
      images: data.images ?? [],
      tags: data.tags ?? [],
      authorId,
      authorTeam,
    },
  });
}

export async function updateBoardPost(
  id: string,
  data: CreateBoardPostRequest,
) {
  return prisma.boardPost.update({
    where: { id },
    data: {
      category: data.category,
      title: data.title,
      content: data.content,
      images: data.images ?? [],
      tags: data.tags ?? [],
    },
    include: {
      author: { select: authorSelect },
    },
  });
}

export async function deleteBoardPost(id: string) {
  return prisma.boardPost.delete({ where: { id } });
}

export async function isBoardCommentLikedByUser(
  commentId: string,
  userId: string,
): Promise<boolean> {
  const like = await prisma.boardCommentLike.findUnique({
    where: { commentId_userId: { commentId, userId } },
    select: { id: true },
  });
  return like !== null;
}

export async function getLikedCommentIdsForPost(
  postId: string,
  userId: string,
): Promise<Set<string>> {
  const likes = await prisma.boardCommentLike.findMany({
    where: {
      userId,
      comment: { postId },
    },
    select: { commentId: true },
  });
  return new Set(likes.map((l) => l.commentId));
}

export async function toggleBoardCommentLike(
  commentId: string,
  userId: string,
): Promise<BoardCommentLikeResult> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.boardCommentLike.findUnique({
      where: { commentId_userId: { commentId, userId } },
      select: { id: true },
    });

    if (existing) {
      await tx.boardCommentLike.delete({ where: { id: existing.id } });
      const comment = await tx.boardComment.update({
        where: { id: commentId },
        data: { commentLikeCount: { decrement: 1 } },
        select: { commentLikeCount: true },
      });
      return { liked: false, commentLikeCount: comment.commentLikeCount };
    }

    try {
      await tx.boardCommentLike.create({ data: { commentId, userId } });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const comment = await tx.boardComment.findUniqueOrThrow({
          where: { id: commentId },
          select: { commentLikeCount: true },
        });
        return { liked: true, commentLikeCount: comment.commentLikeCount };
      }
      throw error;
    }

    const comment = await tx.boardComment.update({
      where: { id: commentId },
      data: { commentLikeCount: { increment: 1 } },
      select: { commentLikeCount: true },
    });

    return { liked: true, commentLikeCount: comment.commentLikeCount };
  });
}

export async function getBoardPostAuthorId(
  postId: string,
): Promise<string | null> {
  const post = await prisma.boardPost.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });
  return post?.authorId ?? null;
}

export async function getBoardCommentParent(commentId: string) {
  return prisma.boardComment.findUnique({
    where: { id: commentId },
    select: { postId: true, depth: true },
  });
}

/** 부모 댓글의 존재·소속·depth 검증은 호출하는 쪽에서 끝낸 뒤 부른다. */
export async function createBoardComment({
  postId,
  authorId,
  authorTeam,
  content,
  parentId,
  depth,
}: {
  postId: string;
  authorId: string;
  authorTeam: string | null;
  content: string;
  parentId?: string;
  depth: number;
}) {
  return prisma.boardComment.create({
    data: { postId, authorId, authorTeam, content, parentId: parentId ?? null, depth },
    include: {
      author: { select: authorSelect },
      replies: { select: { id: true } },
    },
  });
}

export async function deleteBoardComment(id: string) {
  return prisma.boardComment.delete({ where: { id } });
}
