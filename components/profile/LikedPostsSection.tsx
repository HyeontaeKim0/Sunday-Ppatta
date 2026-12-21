import Link from "next/link";
import BoardCard from "@/components/board/boardCard/BoardCard";
import type { BoardPost } from "@/lib/types/BoardData";

export default function LikedPostsSection({
  posts,
  hideHeader = false,
}: {
  posts: BoardPost[];
  hideHeader?: boolean;
}) {
  return (
    <section className="flex flex-col gap-4 w-full">
      {!hideHeader && (
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-[#111111]">좋아요한 글</h2>
          <span className="text-sm text-[#737373]">({posts.length}개)</span>
        </div>
      )}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 rounded-lg bg-white border border-neutral-200 text-[#737373]">
          <span className="text-3xl mb-3">❤️</span>
          <p className="text-sm font-semibold">아직 좋아요한 글이 없어요</p>
          <Link
            href="/board"
            className="mt-3 text-sm font-semibold text-signature hover:underline"
          >
            게시판 둘러보기
          </Link>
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
    </section>
  );
}
