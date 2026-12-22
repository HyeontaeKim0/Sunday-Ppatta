"use client";

import { useEffect } from "react";
import type { Session } from "next-auth";
import { signOut } from "next-auth/react";
import { Drawer, Button, useOverlayState } from "@heroui/react";
import { useRouter } from "next/navigation";
import { clearTeam } from "@/app/team/actions";
import { Bell, Menu } from "lucide-react";

import { getDisplayName, OPERATOR_NAME } from "@/lib/utils/anonymousName";
import type { NotificationItem } from "@/lib/types/NotificationData";
import {
  useMarkNotificationsReadMutation,
  useNotificationsQuery,
} from "@/lib/queries/notifications";
import NotificationList from "@/components/navBar/component/myProfile/notificationList/NotificationList";
import ProfileAvatar from "@/components/team/ProfileAvatar";

import { MessageCircleMore } from "lucide-react";

export default function MyProfile({ session }: { session: Session }) {
  const router = useRouter();
  const drawerState = useOverlayState();
  // 관리자 계정은 내 메뉴에서 운영자로 보인다. 글을 쓸 때의 표시(팀을 달면 팬)와는 별개다.
  const isOperator = session.user?.role === "ADMIN";
  const displayName = isOperator
    ? OPERATOR_NAME
    : getDisplayName({
        userId: session.user?.id || "",
        role: session.user?.role,
        team: session.user?.team,
      });

  const { data, isPending, isError, refetch } = useNotificationsQuery();
  const markReadMutation = useMarkNotificationsReadMutation();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  useEffect(() => {
    if (drawerState.isOpen) {
      void refetch();
    }
  }, [drawerState.isOpen, refetch]);

  const handleMarkAllRead = () => {
    markReadMutation.mutate({ markAll: true });
  };

  const handleSignOut = async () => {
    drawerState.close();
    await clearTeam();
    await signOut({ callbackUrl: "/home" });
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    try {
      await markReadMutation.mutateAsync({ ids: [notification.id] });
    } catch {
      return;
    }

    drawerState.close();
    router.push(
      `/board/${notification.postId}#comment-${notification.commentId}`,
    );
  };

  return (
    <Drawer state={drawerState}>
      <Button
        aria-label="메뉴 열기"
        variant="secondary"
        className="relative bg-transparent px-2 h-auto min-h-0 py-1"
      >
        <Menu className="w-6 h-6 text-[#111111]" />
        {unreadCount > 0 && (
          <span
            aria-hidden
            className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-red-500"
          />
        )}
      </Button>

      <Drawer.Backdrop>
        <Drawer.Content placement="right">
          <Drawer.Dialog className="flex flex-col h-full">
            <Drawer.Header>
              <Drawer.CloseTrigger className="text-[#737373] hover:text-[#111111] transition-colors text-xl mt-3 mr-2" />
              <Drawer.Heading>
                <div className="flex items-center gap-3 mt-3">
                  <ProfileAvatar
                    team={session.user?.team}
                    size={48}
                    isOperator={isOperator}
                  />
                  <div className="flex flex-col">
                    <span className="text-base font-bold text-[#111111]">
                      {displayName}
                    </span>
                    <span className="text-xs text-[#737373]">
                      {session.user?.email}
                    </span>
                  </div>
                </div>
              </Drawer.Heading>
            </Drawer.Header>

            <Drawer.Body className="flex flex-1 flex-col px-0 min-h-0">
              <div className="px-4 flex flex-1 flex-col min-h-0 mt-6">
                {unreadCount > 0 && notifications.length > 0 && (
                  <div className="flex justify-end mb-3 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-xs font-semibold text-[#555555] bg-[#f5f5f5]"
                      onPress={handleMarkAllRead}
                      isDisabled={markReadMutation.isPending}
                    >
                      모두 읽음
                    </Button>
                  </div>
                )}

                {isPending && notifications.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center">
                    <p className="text-sm text-center text-[#737373]">
                      알림을 불러오는 중...
                    </p>
                  </div>
                ) : isError ? (
                  <div className="flex flex-1 flex-col items-center justify-center text-[#737373]">
                    <p className="text-sm font-semibold">
                      알림을 불러오지 못했어요
                    </p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center text-[#737373]">
                    <Bell className="w-8 h-8 mb-2 opacity-40" />
                    <p className="text-sm font-semibold">새 알림이 없어요</p>
                  </div>
                ) : (
                  <NotificationList
                    notifications={notifications}
                    onNotificationClick={handleNotificationClick}
                  />
                )}
              </div>
            </Drawer.Body>

            <Drawer.Footer>
              <div className="px-4">
                <Button
                  slot="close"
                  variant="secondary"
                  className="w-full justify-start px-4 py-3 rounded-3xl text-sm font-semibold text-[#111111] bg-[#f5f5f5] hover:bg-[#e5e5e5]"
                  onPress={() => router.push("/profile")}
                >
                  마이페이지
                </Button>
              </div>
              <Button
                className="flex-1 bg-signature text-white"
                onPress={handleSignOut}
              >
                로그아웃
              </Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
