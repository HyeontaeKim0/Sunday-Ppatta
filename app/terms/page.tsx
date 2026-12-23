import type { Metadata } from "next";
import { LegalDoc, LegalList, LegalSection } from "@/components/legal/LegalDoc";
import { SERVICE_NAME } from "@/lib/brand";
import { CONTACT_EMAIL, EFFECTIVE_DATE } from "@/lib/legal";

export const metadata: Metadata = {
  title: "이용약관",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalDoc
      title="이용약관"
      intro={`시행일 ${EFFECTIVE_DATE}`}
    >
      <LegalSection title="제1조 (목적)">
        <p>
          이 약관은 {SERVICE_NAME}(이하 “서비스”)가 제공하는 KBO 리그 경기 일정,
          구장 정보, 커뮤니티 기능의 이용 조건과 운영자·이용자의 권리와 의무를
          정합니다.
        </p>
      </LegalSection>

      <LegalSection title="제2조 (서비스의 성격)">
        <LegalList
          items={[
            "서비스는 야구 팬이 운영하는 비공식 서비스이며 KBO, 각 구단과 제휴하거나 승인받은 관계가 아닙니다. 구단명·로고 등 상표는 각 권리자에게 있습니다.",
            "경기 일정, 예매 안내, 구장·맛집 정보는 참고용입니다. 일정 변경과 예매는 반드시 KBO와 구단 공식 채널에서 확인해 주세요.",
            "서비스는 현재 시범 운영 단계이며 기능과 내용이 예고 없이 바뀌거나 중단될 수 있습니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="제3조 (이용 계약과 계정)">
        <LegalList
          items={[
            "글 읽기와 일정 확인은 가입 없이 할 수 있습니다. 글·댓글 작성, 좋아요 등은 Google 계정으로 로그인해야 합니다.",
            "로그인하면 이 약관과 개인정보처리방침에 동의한 것으로 봅니다.",
            "계정은 본인만 사용해야 하며, 다른 사람에게 넘기거나 빌려줄 수 없습니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="제4조 (익명 표시)">
        <p>
          커뮤니티에서 작성자는 응원팀과 임의 번호로 만든 익명 이름으로 표시되며,
          이메일과 Google 계정 이름은 다른 이용자에게 보이지 않습니다. 다만 법령에
          따른 요청이 있거나 운영자가 불법 행위를 확인·조치해야 할 때에는 계정
          정보를 확인할 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="제5조 (게시물의 권리와 책임)">
        <LegalList
          items={[
            "게시물의 저작권은 작성자에게 있고, 내용에 대한 책임도 작성자에게 있습니다.",
            "작성자는 서비스 운영과 홍보(검색 노출, 링크 미리보기, 공유 화면 등)에 필요한 범위에서 게시물을 무상으로 이용하도록 허락합니다. 이 허락은 게시물을 삭제하거나 탈퇴하면 끝납니다. 다만 이미 다른 사람이 복사하거나 공유한 것까지 거둘 수는 없습니다.",
            "타인의 사진이나 글을 허락 없이 올려서는 안 됩니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="제6조 (금지 행위)">
        <p>다음에 해당하는 글·댓글·사진을 올리거나 행위를 해서는 안 됩니다.</p>
        <LegalList
          items={[
            "욕설, 혐오·차별 표현, 특정인이나 특정 팀 팬을 향한 비방과 괴롭힘",
            "타인의 이름, 연락처, 계정 등 개인정보 노출",
            "티켓 암표 판매·구매, 대리 예매 알선 등 불법·사기 거래와 그 유도",
            "광고·홍보, 도배, 서비스와 무관한 링크",
            "음란물, 폭력적인 내용, 불법 촬영물과 같이 법령에 어긋나는 내용",
            "타인의 저작권·초상권 등 권리 침해",
            "서비스의 정상 운영을 방해하거나 자동화된 방법으로 정보를 수집하는 행위",
          ]}
        />
      </LegalSection>

      <LegalSection title="제7조 (운영자의 조치)">
        <LegalList
          items={[
            "운영자는 제6조에 어긋나는 게시물을 알리지 않고 숨기거나 삭제할 수 있고, 반복하는 이용자의 이용을 제한하거나 계정을 삭제할 수 있습니다.",
            "글과 댓글의 “신고·차단” 버튼으로 문제가 있는 게시물을 신고하거나 그 사용자를 차단할 수 있습니다. 차단하면 그 사용자의 글·댓글·알림이 보이지 않으며, 마이페이지에서 해제할 수 있습니다.",
            "접수된 신고는 24시간 안에 확인하는 것을 목표로 하며, 이 약관에 어긋나면 해당 게시물을 삭제하고 반복하는 이용자의 이용을 제한합니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="제8조 (이용 종료와 탈퇴)">
        <p>
          이용자는 언제든지 탈퇴할 수 있습니다. 탈퇴하면 계정 정보와 함께 작성한
          글·댓글·좋아요가 삭제됩니다. 자세한 내용은 개인정보처리방침을
          확인해 주세요.
        </p>
      </LegalSection>

      <LegalSection title="제9조 (책임의 제한)">
        <LegalList
          items={[
            "서비스는 무료로 있는 그대로 제공되며, 정보의 정확성과 지속적인 이용 가능을 보증하지 않습니다.",
            "이용자 사이, 또는 이용자와 제3자 사이에 게시물이나 거래로 생긴 분쟁은 당사자가 해결해야 하며, 운영자는 고의 또는 중대한 과실이 없는 한 책임지지 않습니다.",
            "천재지변, 외부 서비스(호스팅, 로그인, 지도 등)의 장애로 생긴 이용 불편에 대해서도 운영자는 책임지지 않습니다.",
          ]}
        />
      </LegalSection>

      <LegalSection title="제10조 (약관의 변경)">
        <p>
          약관을 바꿀 때에는 시행일 7일 전부터 서비스 화면에 알립니다. 이용자에게
          불리한 변경은 30일 전에 알립니다.
        </p>
      </LegalSection>

      <LegalSection title="제11조 (준거법과 관할)">
        <p>
          이 약관은 대한민국 법률에 따르며, 분쟁이 생기면 민사소송법에 따른 관할
          법원에서 해결합니다.
        </p>
      </LegalSection>

      <LegalSection title="문의">
        <p>
          {CONTACT_EMAIL ? (
            <>
              운영자 연락처:{" "}
              <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </>
          ) : (
            "문의 연락처는 준비 중입니다."
          )}
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
