"use client";

import { useState } from "react";
import { Modal, useOverlayState } from "@heroui/react";
import { useRouter } from "next/navigation";
import SSOModal, {
  useOverlayState as useLoginState,
} from "@/components/auth/SSOModal";
import {
  REPORT_DETAIL_MAX,
  REPORT_REASONS,
  type ReportReason,
} from "@/lib/utils/reportReasons";

type Step = "menu" | "report" | "block" | "reported" | "blocked";

/**
 * 글·댓글의 "신고·차단" 버튼과 창. 작성자 id를 모르는 익명 게시판이라
 * 서버에는 글·댓글 id만 보내고, 작성자는 서버가 찾는다.
 */
export default function ReportBlockButton({
  postId,
  commentId,
  currentUserId,
  className = "",
}: {
  postId?: string;
  commentId?: string;
  currentUserId?: string;
  className?: string;
}) {
  const router = useRouter();
  const modal = useOverlayState();
  const loginModal = useLoginState();
  const [step, setStep] = useState<Step>("menu");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const target = postId ? { postId } : { commentId };

  const open = () => {
    if (!currentUserId) {
      loginModal.open();
      return;
    }
    setStep("menu");
    setReason(null);
    setDetail("");
    setError("");
    modal.open();
  };

  const send = async (url: string, body: object, next: Step) => {
    setIsPending(true);
    setError("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) throw new Error(data?.error ?? "처리하지 못했어요.");
      setStep(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "처리하지 못했어요.");
    } finally {
      setIsPending(false);
    }
  };

  const finishBlock = () => {
    modal.close();
    // 글 화면에서 차단했으면 목록으로, 댓글에서 차단했으면 그 사람의 댓글이 사라지게 다시 불러온다.
    if (postId) router.push("/board");
    else window.location.reload();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`text-xs text-[#737373] hover:text-red-500 transition-colors cursor-pointer ${className}`}
      >
        신고·차단
      </button>
      <SSOModal state={loginModal} />

      <Modal state={modal}>
        <Modal.Backdrop isDismissable={!isPending}>
          <Modal.Container placement="center" size="sm">
            <Modal.Dialog className="bg-[#ffffff] rounded-2xl p-6 md:p-8">
              <Modal.Header className="flex justify-end">
                <Modal.CloseTrigger
                  isDisabled={isPending}
                  className="text-[#737373] hover:text-[#111111] transition-colors text-xl disabled:opacity-40"
                />
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-4 pb-2">
                {step === "menu" && (
                  <>
                    <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                      이 {postId ? "글" : "댓글"}을 어떻게 할까요?
                    </Modal.Heading>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setStep("report")}
                        className="rounded-lg border border-[#e5e5e5] px-4 py-3 text-left text-sm font-semibold hover:bg-[#f5f5f5]"
                      >
                        신고하기
                        <span className="block text-xs font-normal text-[#737373]">
                          운영자가 확인하고 이용약관에 어긋나면 삭제해요.
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep("block")}
                        className="rounded-lg border border-[#e5e5e5] px-4 py-3 text-left text-sm font-semibold hover:bg-[#f5f5f5]"
                      >
                        이 사용자 차단하기
                        <span className="block text-xs font-normal text-[#737373]">
                          이 사용자의 글과 댓글이 더 이상 보이지 않아요.
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {step === "report" && (
                  <>
                    <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                      신고 사유를 골라 주세요
                    </Modal.Heading>
                    <div role="radiogroup" className="flex flex-col gap-1.5">
                      {(Object.keys(REPORT_REASONS) as ReportReason[]).map(
                        (key) => (
                          <label
                            key={key}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e5e5e5] px-3 py-2.5 text-sm has-[:checked]:border-signature has-[:checked]:bg-signature/10"
                          >
                            <input
                              type="radio"
                              name="reason"
                              checked={reason === key}
                              onChange={() => setReason(key)}
                              className="accent-[var(--team,#111111)]"
                            />
                            {REPORT_REASONS[key]}
                          </label>
                        ),
                      )}
                    </div>
                    <textarea
                      value={detail}
                      onChange={(e) => setDetail(e.target.value)}
                      maxLength={REPORT_DETAIL_MAX}
                      rows={3}
                      placeholder="자세한 내용이 있다면 적어 주세요 (선택)"
                      className="w-full resize-none rounded-lg border border-[#d4d4d4] px-3 py-2.5 text-sm focus:outline-none focus:border-signature"
                    />
                  </>
                )}

                {step === "block" && (
                  <>
                    <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                      이 사용자를 차단할까요?
                    </Modal.Heading>
                    <p className="text-sm text-[#525252]">
                      이 사용자의 글, 댓글, 알림이 보이지 않아요. 상대에게는
                      알려지지 않고, 마이페이지의 “차단한 사용자”에서 언제든
                      해제할 수 있어요.
                    </p>
                  </>
                )}

                {step === "reported" && (
                  <>
                    <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                      신고가 접수됐어요
                    </Modal.Heading>
                    <p className="text-sm text-[#525252]">
                      확인한 뒤 이용약관에 어긋나면 삭제할게요. 이 사용자의
                      글이 더 보이지 않게 하려면 차단할 수 있어요.
                    </p>
                  </>
                )}

                {step === "blocked" && (
                  <Modal.Heading className="text-center text-lg font-bold text-[#111111]">
                    차단했어요
                  </Modal.Heading>
                )}

                {error && (
                  <p role="alert" className="text-sm text-red-500">
                    {error}
                  </p>
                )}
              </Modal.Body>

              <Modal.Footer className="flex gap-2 pt-4">
                {step === "report" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setStep("menu")}
                      disabled={isPending}
                      className="flex-1 rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm font-semibold text-[#555555] hover:bg-[#f5f5f5] disabled:opacity-40"
                    >
                      이전
                    </button>
                    <button
                      type="button"
                      disabled={!reason || isPending}
                      onClick={() =>
                        send("/api/reports", { ...target, reason, detail }, "reported")
                      }
                      className="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isPending ? "접수 중..." : "신고하기"}
                    </button>
                  </>
                )}
                {step === "block" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setStep("menu")}
                      disabled={isPending}
                      className="flex-1 rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm font-semibold text-[#555555] hover:bg-[#f5f5f5] disabled:opacity-40"
                    >
                      이전
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => send("/api/blocks", target, "blocked")}
                      className="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40"
                    >
                      {isPending ? "차단 중..." : "차단하기"}
                    </button>
                  </>
                )}
                {step === "reported" && (
                  <>
                    <button
                      type="button"
                      onClick={modal.close}
                      className="flex-1 rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm font-semibold text-[#555555] hover:bg-[#f5f5f5]"
                    >
                      닫기
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("block")}
                      className="flex-1 rounded-lg bg-signature px-4 py-2.5 text-sm font-semibold text-white hover:brightness-90"
                    >
                      차단도 하기
                    </button>
                  </>
                )}
                {step === "blocked" && (
                  <button
                    type="button"
                    onClick={finishBlock}
                    className="flex-1 rounded-lg bg-signature px-4 py-2.5 text-sm font-semibold text-white hover:brightness-90"
                  >
                    확인
                  </button>
                )}
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
