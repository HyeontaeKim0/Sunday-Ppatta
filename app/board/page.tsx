import { Suspense } from "react";
import Link from "next/link";
import {
  BOARD_FILTER_LABELS,
  HOT_FILTER,
} from "@/lib/utils/BoardCategories";
import BoardGreeting from "@/components/board/BoardGreeting";
import CreatePostButton from "@/components/board/createPost/Button";
import BoardSideFilters from "@/components/board/sideFilters/SideFilters";
import BoardCard from "@/components/board/boardCard/BoardCard";
import {
  getBoardPosts,
  getHotBoardPosts,
} from "@/lib/services/boardService";
import { presentBoardPosts } from "@/lib/utils/boardPresenter";
import type { Metadata } from "next";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "커뮤니티",
  description:
    "경기토크, 직관후기, 직관메이트를 나누는 야구 커뮤니티입니다.",
  alternates: {
    canonical: "/board",
  },
};

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const viewerId = (await auth())?.user?.id;
  const [rawPosts, rawHotPosts] = await Promise.all([
    getBoardPosts(undefined, undefined, viewerId),
    getHotBoardPosts(undefined, viewerId),
  ]);
  const allPosts = presentBoardPosts(rawPosts);
  const hotPosts = presentBoardPosts(rawHotPosts);
  const isHot = category === HOT_FILTER;
  const filteredPosts = isHot
    ? hotPosts
    : category
      ? allPosts.filter((p) => p.category === category)
      : allPosts;

  const categories = allPosts.reduce(
    (acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  // 인기 필터는 항상 맨 앞에 보인다.
  const filterCounts = { [HOT_FILTER]: hotPosts.length, ...categories };

  const tagCounts = allPosts
    .flatMap((p) => p.tags)
    .reduce(
      (acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

  const popularTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([tag]) => tag);

  return (
    <div className="flex flex-1 font-sans w-full">
      {/* 모바일: 단일 컬럼 / 데스크탑: 사이드바 + 콘텐츠 */}
      <div className="flex w-full max-w-6xl mx-auto">
        {/* 데스크탑 사이드바 */}
        <div className="hidden md:flex flex-col py-10 px-8 w-[280px] shrink-0">
          <CreatePostButton />
          <Suspense>
            <BoardSideFilters
              categories={filterCounts}
              popularTags={popularTags}
            />
          </Suspense>
        </div>

        {/* 메인 콘텐츠 */}
        {/* min-w-0: 없으면 가로로 넘기는 카테고리 칩 너비만큼 본문이 넓어져 카드가 잘린다. */}
        <div className="flex min-w-0 flex-col gap-3 flex-1 font-sans px-4 py-5 md:py-10 md:px-6">
          {/* 모바일 카테고리 필터 + 글쓰기 버튼 */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex-1 overflow-hidden">
              <Suspense>
                <BoardSideFilters
                  categories={filterCounts}
                  popularTags={popularTags}
                  mobileMode
                />
              </Suspense>
            </div>
            <div className="shrink-0">
              <CreatePostButton compact />
            </div>
          </div>

          {/* 타이틀 */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal mt-1">
                {category
                  ? (BOARD_FILTER_LABELS[category] ?? category)
                  : "전체 게시판"}
              </h1>
              <span className="text-sm text-text-signature mt-1">
                ({filteredPosts.length}개)
              </span>
            </div>
            <span className="text-sm text-text-signature mt-1">
              <BoardGreeting />
            </span>
            <div className="w-full h-px bg-[#e5e5e5] mt-4 mb-2"></div>
          </div>

          {/* 게시글 목록 */}
          <div className="flex flex-col gap-3">
            {filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-[#737373]">
                <span className="text-4xl mb-4">📭</span>
                <p className="text-lg font-bold mb-1">
                  {isHot ? "아직 인기 게시글이 없어요" : "아직 게시글이 없어요"}
                </p>
                <p className="text-sm">
                  {isHot
                    ? "게시판에서 글을 읽어보면 순위가 올라가요!"
                    : "첫 번째 글을 작성해보세요!"}
                </p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <Link key={post.id} href={`/board/${post.id}`}>
                  <BoardCard
                    post={post}
                    // 인기 목록은 누적이 아니라 오늘 조회수를 보여준다.
                    displayViewCount={
                      "todayViewCount" in post
                        ? (post.todayViewCount as number)
                        : undefined
                    }
                  />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
