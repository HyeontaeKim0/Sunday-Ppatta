"use client";

import { useState } from "react";
import { Modal, useOverlayState } from "@heroui/react";
import { signOut } from "next-auth/react";

const CONFIRM_WORD = "탈퇴";

export default function DeleteAccountSection({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  const modal = useOverlayState();
  const [typed, setTyped] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setTyped("");
    setError("");
    modal.close();
  };

  const handleDelete = async () => {
    setIsPending(true);
    setError("");
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "탈퇴하지 못했어요.");
      }
      // 계정이 없어졌으니 로그인 쿠키도 함께 지우고 첫 화면으로 보낸다.
      await signOut({ callbackUrl: "/home" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "탈퇴하지 못했어요.");
      setIsPending(false);
    }
  };

  return (
    <section className="flex flex-col items-start gap-2 border-t border-[#e5e5e5] pt-6">
      <button
        type="button"
        onClick={modal.open}
        className="text-sm text-[#737373] underline cursor-pointer"
      >
        회원 탈퇴
      </button>

      <Modal state={modal}>
        <Modal.Backdrop isDismissable={!isPending}>
          <Modal.Container placement="center" size="sm">
            <Modal.Dialog className="bg-[#ffffff] rounded-2xl p-6 md:p-8">
              <Modal.Header className="flex justify-end">
                <Modal.CloseTrigger
                  onPress={close}
                  isDisabled={isPending}
                  className="text-[#737373] hover:text-[#111111] transition-colors text-xl disabled:opacity-40"
                />
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-4 pb-2">
                <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                  정말 탈퇴하시겠어요?
                </Modal.Heading>
                {isAdmin ? (
                  <p className="text-sm text-[#525252]">
                    관리자 계정은 직접 탈퇴할 수 없어요.
                  </p>
                ) : (
                  <>
                    <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-[#525252] mt-5">
                      <li>내가 쓴 글과 댓글, 올린 사진이 모두 삭제돼요.</li>
                      <li>내가 누른 좋아요와 받은 알림도 사라져요.</li>
                      <li>삭제한 내용은 되돌릴 수 없어요.</li>
                    </ul>
                    <label className="flex flex-col gap-1.5 text-sm text-[#333333]">
                      <span>
                        확인을 위해 <b>{CONFIRM_WORD}</b>를 입력해 주세요.
                      </span>
                      <input
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        disabled={isPending}
                        autoComplete="off"
                        className=" mt-5 rounded-lg border border-[#d4d4d4] px-3 py-2.5 text-base focus:outline-none focus:border-red-500"
                      />
                    </label>
                    {error && (
                      <p role="alert" className="text-sm text-red-500">
                        {error}
                      </p>
                    )}
                  </>
                )}
              </Modal.Body>
              <Modal.Footer className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={close}
                  disabled={isPending}
                  className="flex-1 rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm font-semibold text-[#555555] hover:bg-[#f5f5f5] disabled:opacity-40"
                >
                  취소
                </button>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={typed !== CONFIRM_WORD || isPending}
                    className="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isPending ? "탈퇴 중..." : "탈퇴하기"}
                  </button>
                )}
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </section>
  );
}
