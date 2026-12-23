import type { Role } from "@prisma/client";
import { getDisplayName } from "@/lib/utils/anonymousName";
import type { BoardComment, PublicAuthor } from "@/lib/types/BoardData";

/**
 * DB 조회 결과를 브라우저로 내려보내기 전에 거치는 변환 계층.
 * 익명 게시판이므로 작성자의 id / authorId 등 계정 식별 값은 응답에서 제거하고,
 * 화면에 필요한 값(표시 이름, 내 글 여부, 글쓴이 여부)만 서버에서 계산해 내려준다.
 * 서버 전용 모듈이다(클라이언트 컴포넌트에서 import 하지 않는다).
 */

type RawAuthor = { id: string; role: Role };

export function toPublicAuthor(
  author: RawAuthor,
  team?: string | null,
): PublicAuthor {
  return {
    displayName: getDisplayName({
      userId: author.id,
      role: author.role,
      team,
    }),
    // 팀을 달고 쓴 관리자 글은 일반 팬과 같게 내려간다(공지·자동 글은 팀이 없다).
    role: author.role === "ADMIN" && !team ? "ADMIN" : "USER",
    team: team ?? null,
  };
}

type RawPost = {
  authorId: string;
  author: RawAuthor;
  authorTeam?: string | null;
};

/** 게시글 한 건 변환: authorId·author.id 제거, displayName / isMine 추가 */
export function presentBoardPost<T extends RawPost>(
  post: T,
  viewerId?: string,
) {
  // authorId는 응답에 포함되지 않도록 분리해서 버린다.
  const { authorId, author, authorTeam, ...rest } = post;
  return {
    ...rest,
    author: toPublicAuthor(author, authorTeam),
    isMine: viewerId !== undefined && viewerId === authorId,
  };
}

export function presentBoardPosts<T extends RawPost>(
  posts: T[],
  viewerId?: string,
) {
  return posts.map((post) => presentBoardPost(post, viewerId));
}

export type RawBoardComment = {
  id: string;
  content: string;
  createdAt: Date | string;
  parentId: string | null;
  depth: number;
  commentLikeCount?: number;
  /** 값이 있으면 지워진 댓글이다. 답글 때문에 행만 남아 있다. */
  deletedAt?: Date | string | null;
  /** 값이 있으면 작성자가 내용을 고친 댓글이다. 시각은 내려주지 않고 여부만 알린다. */
  editedAt?: Date | string | null;
  authorId: string;
  authorTeam?: string | null;
  author: RawAuthor;
  // 가장 깊은 단계는 { id }만 조회되므로 작성자 정보가 없는 항목이 섞일 수 있다.
  replies?: Array<RawBoardComment | { id: string }>;
};

function isFullComment(
  comment: RawBoardComment | { id: string },
): comment is RawBoardComment {
  return "author" in comment;
}

/**
 * 댓글 트리 변환. 필요한 필드만 골라 담는 방식(화이트리스트)이라
 * 새 컬럼이 추가되어도 실수로 응답에 노출되지 않는다.
 */
export function presentBoardComments(
  comments: Array<RawBoardComment | { id: string }>,
  context: {
    viewerId?: string;
    postAuthorId: string;
    likedIds: Set<string>;
    /** 보는 사람이 차단한 사용자 id. 이들의 댓글은 답글째로 가린다. */
    blockedIds?: ReadonlySet<string>;
  },
): BoardComment[] {
  return (
    comments
      .filter(isFullComment)
      // 지워진 댓글은 작성자가 보이지 않으므로 차단 여부와 상관없이 남기고 답글을 이어 보여 준다.
      .filter(
        (comment) =>
          comment.deletedAt || !context.blockedIds?.has(comment.authorId),
      )
      .map((comment) =>
        comment.deletedAt
          ? presentDeletedComment(comment, context)
          : {
              id: comment.id,
              content: comment.content,
              createdAt: comment.createdAt,
              parentId: comment.parentId,
              depth: comment.depth,
              commentLikeCount: comment.commentLikeCount ?? 0,
              isLiked: context.likedIds.has(comment.id),
              isDeleted: false,
              isEdited: Boolean(comment.editedAt),
              author: toPublicAuthor(comment.author, comment.authorTeam),
              isMine:
                context.viewerId !== undefined &&
                context.viewerId === comment.authorId,
              isPostAuthor: comment.authorId === context.postAuthorId,
              replies: presentBoardComments(comment.replies ?? [], context),
            },
      )
  );
}

type CommentContext = Parameters<typeof presentBoardComments>[1];

/** 지워진 댓글: 내용·작성자·좋아요를 서버에서 비우고 답글 트리만 남긴다. */
function presentDeletedComment(
  comment: RawBoardComment,
  context: CommentContext,
): BoardComment {
  return {
    id: comment.id,
    content: "",
    createdAt: comment.createdAt,
    parentId: comment.parentId,
    depth: comment.depth,
    commentLikeCount: 0,
    isLiked: false,
    isDeleted: true,
    isEdited: false,
    author: { displayName: "", role: "USER", team: null },
    isMine: false,
    isPostAuthor: false,
    replies: presentBoardComments(comment.replies ?? [], context),
  };
}
