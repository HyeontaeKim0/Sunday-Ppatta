"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";

import { SquarePen } from "lucide-react";

export default function CreatePostButton({
  compact = false,
  href = "/board/create",
  label = "+ 글쓰기",
}: {
  compact?: boolean;
  /** 카테고리·태그를 미리 채운 글쓰기 주소 */
  href?: string;
  label?: string;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const loginModalState = useOverlayState();

  const handlePress = () => {
    if (session) {
      router.push(href);
    } else {
      loginModalState.open();
    }
  };

  if (compact) {
    return (
      <div className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] right-5 z-30">
        <button
          onClick={handlePress}
          className="flex items-center justify-center w-[50px] h-[50px] rounded-full bg-signature text-white text-lg font-bold shrink-0 active:brightness-90 transition-colors"
          aria-label="글쓰기"
        >
          <SquarePen className="w-6 h-6" />
        </button>
        <SSOModal state={loginModalState} />
      </div>
    );
  }

  return (
    <>
      <Button
        className="bg-signature text-white rounded-lg w-full h-[50px]"
        onPress={handlePress}
      >
        {label}
      </Button>
      <SSOModal state={loginModalState} />
    </>
  );
}
