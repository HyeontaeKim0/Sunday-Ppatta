import { prisma } from "@/lib/prisma";
import { deleteAccount } from "@/lib/services/accountService";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";

/** DB에서 이미 지운 뒤 저장소의 사진을 지운다. 실패해도 삭제 자체는 성공으로 두고 기록만 남긴다. */
async function removeImages(urls: string[], what: string) {
  try {
    await deleteBoardImages(urls);
  } catch (error) {
    console.error(`${what} 후 사진 삭제 실패`, error);
  }
}

/** 글을 지우고 그 글의 사진도 저장소에서 지운다. 글이 없으면 false. */
export async function deletePostAndImages(postId: string): Promise<boolean> {
  const post = await prisma.boardPost.findUnique({
    where: { id: postId },
    select: { images: true },
  });
  if (!post) return false;

  await prisma.boardPost.delete({ where: { id: postId } });
  await removeImages(post.images, "글 삭제");
  return true;
}

/**
 * 유저를 지운다. 탈퇴와 같은 경로(deleteAccount)라서 남의 글에 눌렀던 좋아요 수와
 * 조회 기록도 함께 정리되고, 그 유저 글의 사진도 저장소에서 지운다.
 */
export async function deleteUserAndImages(userId: string): Promise<void> {
  const images = await deleteAccount(userId);
  await removeImages(images, "유저 삭제");
}
