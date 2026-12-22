import {
  getBoardPostById,
  getLikedCommentIdsForPost,
  isBoardPostLikedByUser,
} from "@/lib/services/boardService";
import {
  presentBoardComments,
  presentBoardPost,
  type RawBoardComment,
} from "@/lib/utils/boardPresenter";
import { auth } from "@/auth";
import BoardDetailClient from "@/components/board/boardDetail/BoardDetailClient";
import CommentSection from "@/components/board/boardDetail/CommentSection";
import Link from "next/link";
import { getBlockedUserIds } from "@/lib/services/moderationService";
import { getOgCloudinaryUrl } from "@/lib/utils/cloudinary";
import { OG_SIZE } from "@/lib/og/size";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getBoardPostById(id);

  if (!post) {
    return { title: "게시글" };
  }

  const description = post.content.replace(/\s+/g, " ").trim().slice(0, 150);

  // 사진이 있는 글은 첫 사진을, 없으면 제목 카드를 미리보기로 쓴다.
  const image = {
    url: post.images[0]
      ? getOgCloudinaryUrl(post.images[0])
      : `/board/${id}/og`,
    ...OG_SIZE,
    alt: post.title,
  };

  return {
    title: post.title,
    description,
    alternates: {
      canonical: `/board/${id}`,
    },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
    },
  };
}

export default async function BoardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, session] = await Promise.all([getBoardPostById(id), auth()]);

  if (!post) notFound();

  const currentUserId = session?.user?.id;
  const [isLiked, likedCommentIds] = currentUserId
    ? await Promise.all([
        isBoardPostLikedByUser(id, currentUserId),
        getLikedCommentIdsForPost(id, currentUserId),
      ])
    : [false, new Set<string>()];

  const blockedIds = new Set(
    currentUserId ? await getBlockedUserIds(currentUserId) : [],
  );
  // 차단한 사용자의 글은 내용을 보여주지 않는다.
  if (blockedIds.has(post.authorId)) {
    return (
      <div className="flex flex-1 font-sans w-full">
        <div className="flex flex-col items-center gap-4 w-full max-w-3xl mx-auto px-4 py-16 text-center">
          <p className="text-base font-bold text-[#111111]">
            차단한 사용자의 글이에요
          </p>
          <p className="text-sm text-[#737373]">
            마이페이지의 “차단한 사용자”에서 해제하면 다시 볼 수 있어요.
          </p>
          <Link href="/board" className="text-sm underline">
            게시판으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  // 브라우저로 내려가기 전에 작성자 식별 값(id, authorId)을 제거하고 표시용 값만 계산한다.
  const { comments: rawComments, ...rawPost } = post;
  const comments = presentBoardComments(rawComments as RawBoardComment[], {
    viewerId: currentUserId,
    postAuthorId: post.authorId,
    likedIds: likedCommentIds,
    blockedIds,
  });
  const publicPost = presentBoardPost(rawPost, currentUserId);

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col w-full max-w-3xl mx-auto px-4 py-5 md:px-8 md:py-10 gap-4 md:gap-6">
        {/* 뒤로가기 */}
        <Link
          href="/board"
          className="flex items-center gap-1.5 text-sm text-[#737373] hover:text-[#111111] transition-colors w-fit"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          게시판으로 돌아가기
        </Link>

        {/* 게시글 본문 (인라인 수정 포함) */}
        <BoardDetailClient
          post={{ ...publicPost, comments }}
          currentUserId={currentUserId}
          hasTeam={Boolean(session?.user?.team)}
          isLiked={isLiked}
        />

        {/* 댓글 섹션 */}
        <div className="bg-white rounded-lg border border-[#e5e5e5] px-4 py-5 md:px-8 md:py-6">
          <CommentSection
            postId={post.id}
            comments={comments}
            currentUserId={currentUserId}
            hasTeam={Boolean(session?.user?.team)}
          />
        </div>
      </div>
    </div>
  );
}
