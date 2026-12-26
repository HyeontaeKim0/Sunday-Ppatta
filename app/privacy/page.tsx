import type { Metadata } from "next";
import { LegalDoc, LegalList, LegalSection } from "@/components/legal/LegalDoc";
import { SERVICE_NAME } from "@/lib/brand";
import { CONTACT_EMAIL, EFFECTIVE_DATE } from "@/lib/legal";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="개인정보처리방침"
      intro={`${SERVICE_NAME}는 개인정보 보호법에 따라 이용자의 개인정보를 보호하고 처리 방법을 알리기 위해 이 방침을 둡니다. 시행일 ${EFFECTIVE_DATE}`}
    >
      <LegalSection title="1. 수집하는 항목과 방법">
        <LegalList
          items={[
            <span key="a">
              <b>Google 로그인 시:</b> 이메일, 이름, 프로필 사진 주소, Google
              계정 식별번호. 로그인 처리를 위해 Google이 발급한 인증 토큰도
              저장합니다.
            </span>,
            <span key="b">
              <b>이용자가 입력하는 정보:</b> 응원팀, 작성한 글·댓글·사진·태그,
              좋아요, 신고한 내용(사유와 설명), 차단한 사용자 목록, 직관
              티켓(경기, 점수, 좌석, 선발투수, 메모, 날씨)
            </span>,
            <span key="c">
              <b>서비스 이용 중 자동 생성:</b> 글 조회 기록(조회한 글, 날짜,
              로그인 계정 또는 임의 식별값), 알림 기록, 접속 로그(IP 주소, 브라우저
              정보)
            </span>,
          ]}
        />
        <p>
          주민등록번호, 전화번호, 정확한 위치 정보는 수집하지 않습니다. 구장 지도는
          이용자의 위치가 아니라 구장 위치를 기준으로 표시합니다.
        </p>
      </LegalSection>

      <LegalSection title="2. 이용 목적">
        <LegalList
          items={[
            "회원 식별과 로그인, 부정 이용 방지",
            "응원팀에 맞는 화면과 익명 이름 제공",
            "글·댓글·좋아요·알림 등 커뮤니티 기능 제공",
            "조회수 집계(같은 사람이 같은 날 여러 번 세지 않도록)와 서비스 개선",
            "문의 응대와 신고된 게시물 처리, 차단 기능 제공",
          ]}
        />
      </LegalSection>

      <LegalSection title="3. 익명 처리">
        <p>
          다른 이용자에게는 이메일과 Google 이름이 보이지 않으며, 응원팀과 임의
          번호로 만든 익명 이름만 보입니다.
        </p>
      </LegalSection>

      <LegalSection title="4. 보유 기간과 파기">
        <LegalList
          items={[
            "회원 정보와 작성 내용은 탈퇴할 때까지 보관합니다. 마이페이지의 \"회원 탈퇴\"를 누르면 계정 정보, 작성한 글·댓글, 올린 사진, 좋아요, 알림, 조회 기록, 내가 한 신고와 차단 기록이 바로 삭제됩니다.",
            "법령에서 따로 보존하도록 한 정보는 그 기간 동안 분리하여 보관한 뒤 파기합니다.",
            "전자적 파일은 복구할 수 없는 방법으로 삭제합니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="5. 제3자 제공">
        <p>
          이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에 따라 수사
          기관 등이 적법한 절차로 요청하는 경우는 예외입니다.
        </p>
      </LegalSection>

      <LegalSection title="6. 처리 위탁과 국외 이전">
        <p>
          서비스 운영을 위해 아래 업체의 서비스를 이용하며, 이 과정에서 개인정보가
          해외 서버에서 처리·보관될 수 있습니다.
        </p>
        <LegalList
          items={[
            "Vercel Inc. — 웹사이트 호스팅, 접속 로그 (이용자의 접속 정보)",
            "Neon, Inc. — 데이터베이스 (회원 정보, 글·댓글 등 모든 저장 정보)",
            "Cloudinary Ltd. — 업로드한 사진 저장·전송 (사진)",
            "Google LLC — 로그인 인증 (Google 계정 정보)",
            "Kakao Corp. — 지도·장소 검색. 구장 페이지를 열면 이용자의 브라우저가 카카오 서버에 직접 접속합니다.",
          ]}
        />
        <p>
          각 업체는 자사의 방침에 따라 정보를 처리하며, 이용 목적 외에는 사용하지
          않도록 하고 있습니다. 해외 이전을 원하지 않으면 로그인하지 않고
          이용하시거나 아래 문의처로 알려 주세요.
        </p>
      </LegalSection>

      <LegalSection title="7. 쿠키와 저장 정보">
        <LegalList
          items={[
            "로그인 상태를 유지하는 쿠키(최대 30일)",
            "로그인하지 않았을 때 응원팀을 기억하는 쿠키",
            "조회수 중복 집계를 막는 임의 식별 쿠키",
          ]}
        />
        <p>
          브라우저 설정에서 쿠키를 지울 수 있으며, 지우면 로그아웃되고 응원팀을
          다시 골라야 합니다. 광고나 이용자 추적을 위한 쿠키는 사용하지 않습니다.
        </p>
      </LegalSection>

      <LegalSection title="8. 이용자의 권리">
        <p>
          이용자는 언제든지 자신의 개인정보를 확인하고 정정·삭제를 요청하거나
          처리 정지를 요청할 수 있으며, 탈퇴로 동의를 철회할 수 있습니다. 요청은
          아래 문의처로 보내 주시면 지체 없이 처리합니다.
        </p>
      </LegalSection>

      <LegalSection title="9. 안전성 확보 조치">
        <LegalList
          items={[
            "전송 구간 암호화(HTTPS)",
            "관리자 기능 접근 제한과 최소 인원의 접근",
            "비밀번호는 저장하지 않으며 Google 로그인을 통해서만 인증",
            "화면에 보이는 글·댓글에는 작성자를 식별할 수 있는 값을 내려보내지 않음",
          ]}
        />
      </LegalSection>

      <LegalSection title="10. 만 14세 미만 아동">
        <p>
          서비스는 만 14세 미만 아동을 대상으로 하지 않으며, 알고 수집하지
          않습니다. 만 14세 미만임을 알게 되면 해당 정보를 삭제합니다.
        </p>
      </LegalSection>

      <LegalSection title="11. 개인정보 보호책임자와 문의">
        <p>
          개인정보 처리에 관한 문의, 열람·삭제 요청, 불만 처리는 운영자가 직접
          맡습니다.
        </p>
        <p>
          {CONTACT_EMAIL ? (
            <>
              연락처:{" "}
              <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </>
          ) : (
            "연락처는 준비 중입니다."
          )}
        </p>
        <p>
          그 밖의 침해 신고·상담은 개인정보침해신고센터(118,
          privacy.kisa.or.kr), 개인정보분쟁조정위원회(1833-6972,
          kopico.go.kr)에 할 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="12. 방침의 변경">
        <p>
          방침을 바꿀 때에는 시행일 7일 전부터 서비스 화면에 알립니다. 이용자의
          권리에 중요한 변경은 30일 전에 알립니다.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
