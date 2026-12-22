import { prisma } from "@/lib/prisma";
import { buildUserViewerKey } from "@/lib/viewTracking";

/**
 * 회원 탈퇴. 계정과 그 계정의 글·댓글·좋아요·알림·모임은 DB의 연쇄 삭제로 함께 지워진다.
 * 연쇄 삭제가 못 하는 두 가지를 같은 트랜잭션에서 직접 처리한다.
 *  - 남의 글·댓글에 눌렀던 좋아요: 글·댓글에 저장된 좋아요 수를 하나씩 줄인다.
 *  - 조회 기록: 계정과 외래키로 이어져 있지 않고 viewerKey 문자열로만 이어진다.
 * 지워진 글에 있던 사진 주소를 돌려준다(저장소의 사진은 호출한 쪽에서 지운다).
 */
export async function deleteAccount(userId: string): Promise<string[]> {
  return prisma.$transaction(async (tx) => {
    const posts = await tx.boardPost.findMany({
      where: { authorId: userId },
      select: { images: true },
    });
    const postLikes = await tx.boardPostLike.findMany({
      where: { userId },
      select: { postId: true },
    });
    const commentLikes = await tx.boardCommentLike.findMany({
      where: { userId },
      select: { commentId: true },
    });

    // 한 사람이 같은 글에 좋아요를 두 번 누를 수 없으므로(unique) 글마다 1씩 줄이면 된다.
    if (postLikes.length > 0) {
      await tx.boardPost.updateMany({
        where: { id: { in: postLikes.map((like) => like.postId) } },
        data: { likeCount: { decrement: 1 } },
      });
    }
    if (commentLikes.length > 0) {
      await tx.boardComment.updateMany({
        where: { id: { in: commentLikes.map((like) => like.commentId) } },
        data: { commentLikeCount: { decrement: 1 } },
      });
    }

    await tx.boardPostView.deleteMany({
      where: { viewerKey: buildUserViewerKey(userId) },
    });
    await tx.user.delete({ where: { id: userId } });

    return posts.flatMap((post) => post.images);
  });
}
