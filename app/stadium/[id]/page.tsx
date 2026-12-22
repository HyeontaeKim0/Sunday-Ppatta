import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BoardCard from "@/components/board/boardCard/BoardCard";
import CreatePostButton from "@/components/board/createPost/Button";
import StadiumMap from "@/components/stadium/StadiumMap";
import { auth } from "@/auth";
import { getBoardPosts } from "@/lib/services/boardService";
import { presentBoardPosts } from "@/lib/utils/boardPresenter";
import {
  findStadium,
  getMapLink,
  getMapQuery,
  getStadiumTeams,
} from "@/lib/utils/stadiums";

// 후기는 계속 늘어나므로 요청할 때마다 읽는다.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const stadium = findStadium((await params).id);
  if (!stadium) return { title: "구장" };

  return {
    title: `${stadium.name} 가이드`,
    description: `${stadium.name} 위치, 주변 맛집과 팬들이 남긴 구장 먹거리 후기.`,
    alternates: { canonical: `/stadium/${stadium.id}` },
  };
}

export default async function StadiumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const stadium = findStadium((await params).id);
  if (!stadium) notFound();

  const teams = getStadiumTeams(stadium);
  const viewerId = (await auth())?.user?.id;
  const posts = presentBoardPosts(
    await getBoardPosts(undefined, stadium.name, viewerId),
  );
  const writeHref = `/board/create?category=food&tag=${encodeURIComponent(stadium.name)}`;

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto px-4 py-5 md:py-10 md:px-6">
        <Link
          href="/stadium"
          className="w-fit text-sm text-[#737373] underline"
        >
          ← 구장 목록
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl md:text-2xl text-text-signature font-title font-normal">
            {stadium.name}
          </h1>
          <p className="text-sm text-[#737373]">
            홈팀 {teams.map((team) => team.name).join(" · ")}
          </p>
        </div>

        <section className="flex flex-col gap-3">
          {/* <h2 className="text-sm font-bold text-[#333333]">지도에서 보기</h2> */}
          <StadiumMap stadiumName={getMapQuery(stadium)} />
        </section>

        <section className="flex flex-col gap-3 mt-10">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#333333]">
              팬들이 남긴 후기 ({posts.length})
            </h2>
            <Link
              href="/board?category=food"
              className="text-xs text-[#737373] underline"
            >
              먹거리 글 전체
            </Link>
          </div>
          <CreatePostButton href={writeHref} label="+ 구장 먹거리 후기 쓰기" />
          {posts.length === 0 ? (
            <div className="rounded-xl border border-[#e5e5e5] bg-white px-4 py-10 text-center text-sm text-[#737373]">
              아직 후기가 없어요. 어떤 음식을 어느 구역에서 팔았는지 첫 후기를
              남겨주세요.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {posts.map((post) => (
                <Link key={post.id} href={`/board/${post.id}`}>
                  <BoardCard post={post} />
                </Link>
              ))}
            </div>
          )}
          <p className="text-xs text-[#737373]">
            메뉴와 매장은 시즌마다 바뀔 수 있어요. 후기 작성 시점을 함께
            적어주시면 도움이 돼요.
          </p>
        </section>
      </div>
    </div>
  );
}
