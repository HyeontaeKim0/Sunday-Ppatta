import Info from "@/components/profile/info/Info";
import BlockedUsersSection from "@/components/profile/BlockedUsersSection";
import DeleteAccountSection from "@/components/profile/DeleteAccountSection";
import ProfileActivityTabs from "@/components/profile/ProfileActivityTabs";
import { requireUser } from "@/lib/auth/requireUser";
import {
  getUserBoardPosts,
  getUserBoardComments,
  getUserLikedPosts,
} from "@/lib/services/profileService";
import { listBlocks } from "@/lib/services/moderationService";
import { presentBoardPosts } from "@/lib/utils/boardPresenter";

export default async function ProfilePage() {
  const session = await requireUser();
  const userId = session.user.id;

  const [posts, comments, likedPosts, blocks] = await Promise.all([
    getUserBoardPosts(userId),
    getUserBoardComments(userId),
    getUserLikedPosts(userId),
    listBlocks(userId),
  ]);

  return (
    <div className="flex flex-1 font-sans w-full">
      <div className="flex flex-col gap-8 w-full max-w-3xl mx-auto px-4 py-5 md:py-12 md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl md:text-2xl font-title font-normal text-[#111111]">
            마이페이지
          </h1>
        </div>

        <Info
          userId={userId}
          email={session.user?.email}
          role={session.user.role}
          team={session.user.team}
        />

        <ProfileActivityTabs
          posts={presentBoardPosts(posts, userId)}
          comments={comments.map(({ id, content, createdAt, post }) => ({
            id,
            content,
            createdAt,
            post,
          }))}
          likedPosts={presentBoardPosts(likedPosts, userId)}
        />

        <BlockedUsersSection
          initialBlocks={blocks.map(({ id, displayName }) => ({ id, displayName }))}
        />

        <DeleteAccountSection isAdmin={session.user.role === "ADMIN"} />
      </div>
    </div>
  );
}
