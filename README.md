# 출루출루

**KBO 팬을 위한 경기 일정 캘린더와 익명 야구 커뮤니티.**
응원팀을 고르면 화면이 그 팀의 색으로 바뀌고, 다음 경기까지 남은 날과 전체 일정, 구장 주변 맛집, 팬들의 이야기를 한곳에서 볼 수 있습니다.

배포: https://sundayppatta.vercel.app · 2027 시즌 개막(3월 20일)을 앞두고 운영 중인 개인 프로젝트입니다.

| 응원팀 선택 | 캘린더 | 커뮤니티 |
| :-: | :-: | :-: |
| ![응원팀 선택](docs/screenshots/team-picker.png) | ![캘린더](docs/screenshots/calendar.png) | ![커뮤니티](docs/screenshots/community.png) |

| 글 상세 | 구장 | 링크 미리보기 |
| :-: | :-: | :-: |
| ![글 상세](docs/screenshots/post.png) | ![구장](docs/screenshots/stadium.png) | ![링크 미리보기](docs/screenshots/link-preview.png) |

## 기능

- **응원팀 캘린더** — 2027 정규시즌 675경기 일정, 다음 경기까지 D-day, 경기 카드의 예매 링크. 팀을 고르면 버튼·선택 표시·배경이 팀 색으로 바뀝니다.
- **익명 커뮤니티** — 글·댓글·답글·좋아요·사진 첨부·인기글·알림. 작성자는 `지나가는 사자 1234`처럼 응원팀과 번호로만 보입니다.
- **구장 가이드** — 9개 구장의 지도와 반경 1km 맛집(카카오맵), 구장별 먹거리 후기.
- **신고·차단·회원 탈퇴** — 사용자 글이 있는 서비스에 필요한 장치. 관리자용 신고 처리 화면 포함.
- **공유** — 글 링크를 붙이면 첫 사진 또는 제목 카드가 미리보기로 뜹니다(`next/og`로 생성).
- **홈 화면에 추가(PWA)** — 앱처럼 열리고, 아이폰 기종별 첫 화면 그림을 제공합니다.

## 기술 스택

| 영역 | 사용 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| UI | Tailwind CSS v4, HeroUI v3, lucide-react |
| 데이터 | PostgreSQL, Prisma 6 (로컬 Docker, 운영 Neon) |
| 인증 | Auth.js v5 (Google, JWT 세션) |
| 이미지·지도 | Cloudinary, 카카오맵 JavaScript SDK |
| 서버 상태 | TanStack Query (알림) |
| 품질 | Vitest, ESLint, TypeScript, GitHub Actions |
| 배포 | Vercel |

## 설계에서 신경 쓴 점

**1. 익명성을 코드 구조로 지킵니다.**
작성자 계정 id가 브라우저로 새어 나가면 익명 게시판이 의미가 없어집니다. DB 조회 결과를 곧바로 내려보내지 않고 `lib/utils/boardPresenter.ts` 변환 계층을 거치게 했습니다. 필요한 필드만 골라 담는 방식이라 컬럼이 늘어도 실수로 노출되지 않고, 응답 어디에도 작성자 id가 없다는 것을 테스트로 고정했습니다. 신고·차단도 같은 원칙입니다. 클라이언트는 작성자를 모르므로 **글·댓글 id만 보내고 서버가 작성자를 찾습니다.** 차단 목록 응답에도 상대의 계정 id는 없습니다.

**2. "지워진 뒤에 남는 것"까지 처리하는 회원 탈퇴.**
계정·글·댓글은 DB의 연쇄 삭제에 맡기고, 연쇄가 못 하는 것을 한 트랜잭션에서 처리합니다. 남의 글에 눌렀던 좋아요는 글에 저장된 숫자를 하나씩 줄이고, 계정과 외래키로 이어지지 않은 조회 기록(`u:계정id`)은 직접 지웁니다. 사진은 저장소에서도 지우되, 실패해도 탈퇴는 성공으로 처리합니다. 탈퇴한 계정의 로그인 정보는 jwt 콜백이 계정이 없으면 세션을 끝냅니다. 삭제 범위는 단위 테스트와 실제 DB 시나리오로 확인했습니다.

**3. 팀 색 테마는 CSS 변수 하나로.**
`layout.tsx`가 응원팀(로그인 시 계정, 아니면 쿠키)을 읽어 `<html>`에 `--team`을 넣고, Tailwind 색(`signature`)과 HeroUI의 `--accent`가 그 값을 따릅니다. 컴포넌트마다 팀을 분기하지 않습니다.

**4. 로그인 직후의 길목 페이지.**
`/auth/after`가 응원팀 유무를 보고 분기합니다. 팀이 있으면 보던 화면으로, 로그인 전에 쿠키로 고른 팀이 있으면 계정에 옮기고, 새 가입자는 팀 선택 → 캘린더로 보냅니다. 돌아갈 주소는 사이트 안 경로만 허용해 열린 리다이렉트를 막습니다(테스트 포함). 로그아웃 때는 팀 쿠키를 지워 계정을 바꿔도 이전 팀이 섞이지 않게 했습니다.

**5. 일정은 정적 데이터로, 계산은 순수 함수로.**
공개된 KBO 일정표를 JSON으로 정리해(`lib/games/`) DB나 외부 호출 없이 읽습니다. 다음 경기·D-day·시작 달 계산은 `today`를 인자로 받는 순수 함수라 날짜를 고정해 테스트할 수 있고, 서버가 넘긴 오늘 날짜를 쓰기 때문에 하이드레이션 불일치도 없습니다.

**6. 조회수는 하루 1회, 로그인 전후로 이어서.**
`BoardPostView`가 (글, 조회자 키, 날짜)를 유니크로 두어 같은 사람이 같은 날 여러 번 세지 않습니다. 비로그인은 임의 식별 쿠키, 로그인은 계정 키를 쓰고, 같은 날 로그인하면 기록을 계정 키로 옮깁니다. 인기글은 오늘 조회수로 정렬합니다.

**7. 링크 미리보기 이미지를 서버에서 생성.**
글에 사진이 있으면 첫 사진을 Cloudinary 변환 URL로, 없으면 제목 카드를 `next/og`로 그립니다. 한글 글꼴(Black Han Sans)을 직접 읽어 넣고, 익명 게시판이므로 카드에는 작성자 정보를 넣지 않습니다.

## 품질

- 테스트 **130개 이상**(Vitest): 익명성 회귀, 일정 계산, 탈퇴·신고·차단 서비스, API 권한(401/403/404), 주소 검증, 이미지 주소 파싱.
- CI(GitHub Actions): push와 PR마다 lint → typecheck → test.
- [`docs/WORKLOG.md`](docs/WORKLOG.md)에 작업마다 **왜 / 무엇을 / 검증 / 남은 일**을 기록했습니다. 실행해 본 검증만 적고, 못 한 것은 못 했다고 적습니다.

## 로컬에서 실행

```bash
cp .env.example .env          # 값을 채웁니다(아래 표)
docker compose up -d postgres # 로컬 PostgreSQL (포트 5431)
npm ci
npx prisma migrate dev        # 스키마 적용
npm run dev                   # http://localhost:3000
```

```bash
npm run lint && npm run typecheck && npm test
```

### 환경 변수

| 이름 | 용도 |
| --- | --- |
| `DATABASE_URL`, `DIRECT_URL` | PostgreSQL 연결 |
| `AUTH_SECRET`, `AUTH_URL` | Auth.js |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google 로그인 |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | 사진 업로드 |
| `NEXT_PUBLIC_KAKAO_MAP_KEY` | 구장 지도(없으면 지도 영역이 숨습니다) |
| `NEXT_PUBLIC_SITE_URL` | 링크 미리보기·사이트맵의 기준 주소 |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 약관·방침에 표시할 문의 이메일 |
| `CRON_SECRET` | 크론 인증(자동 글, 경기 결과) |
| `API_SPORTS_KEY` | 경기 최종 점수(API-Sports) |

## 폴더 구조

```
app/            페이지와 API (board, stadium, profile, admin, api/…)
components/     화면 조각 (board, calendar, moderation, profile …)
lib/
  games/        경기 일정 데이터와 계산
  services/     DB 접근 (boardService, accountService, moderationService …)
  utils/        표시 변환(boardPresenter), 팀 정보, 검증
  validation/   요청 본문 검증
prisma/         스키마와 마이그레이션
tests/          API 라우트 테스트
docs/           작업 기록, 스크린샷
```

## 알려진 한계

- **자동 글 작성 크론**(하루 두 번 주제 글)은 배포 환경의 `CRON_SECRET` 인증이 맞지 않아 보류 중입니다. 등록은 되어 있어 호출은 401로 끝납니다.
- 경기 **시간·결과**는 일정이 발표되거나 경기가 끝난 뒤 채워야 합니다(2027 일정은 8월 29일까지만 발표됐습니다).
- 신고는 운영자가 관리자 화면에서 직접 확인합니다(알림·자동 숨김 없음).

## 면책

KBO 및 각 구단과 관계없는 팬이 만든 비공식 서비스입니다. 구단명·로고 등 상표는 각 권리자에게 있으며, 일정과 예매는 반드시 공식 채널에서 확인해 주세요.
