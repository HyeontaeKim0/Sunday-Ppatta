import type { Metadata, Viewport } from "next";
import { Black_Han_Sans } from "next/font/google";
import localFont from "next/font/local";
import NavBar from "@/components/navBar/NavBar";
import BottomNav from "@/components/navBar/BottomNav";
import { SERVICE_NAME } from "@/lib/brand";
import SiteFooter from "@/components/common/SiteFooter";

import { AuthSessionProvider } from "@/components/auth/session-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { auth } from "@/auth";
import { SPLASH_SCREENS } from "@/lib/splash";
import { getSiteUrl } from "@/lib/utils/siteUrl";
import "./globals.css";

const SITE_DESCRIPTION =
  "응원하는 팀의 경기 일정과 예매 링크, 그리고 야구 커뮤니티.";

// Pretendard(SIL OFL). 자주 쓰는 한글 2,350자와 라틴 문자만 남긴 가변 글꼴이다.
// 없는 글자는 시스템 글꼴로 대신 나온다. 원본·라이선스는 assets/fonts 참고.
const pretendard = localFont({
  src: "../assets/fonts/PretendardSubset.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

// 제목·D-day 숫자 전용 글꼴. 한글 조각은 글자가 쓰일 때만 내려받는다.
const headingFont = Black_Han_Sans({
  variable: "--font-heading",
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SERVICE_NAME,
    template: `%s - ${SERVICE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // 아이폰 홈 화면에 추가할 때 아이콘 밑에 붙는 이름
  appleWebApp: {
    title: SERVICE_NAME,
    startupImage: SPLASH_SCREENS.map(({ size, media }) => ({
      url: `/splash/${size}`,
      media,
    })),
  },
  // Next는 mobile-web-app-capable만 넣는다. 아이폰 첫 화면 그림에는 아래 값이 필요하다.
  other: { "apple-mobile-web-app-capable": "yes" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SERVICE_NAME,
    title: SERVICE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SERVICE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    // 구글 서치콘솔 소유권 확인 토큰 (공개 값 — HTML에 그대로 노출되는 식별자)
    google: "DkO8dCaDmpCVBJRENNM1akxaBU8G8ORSvUW3FMa175U",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // 아이폰 홈 막대 영역 값(safe-area-inset)을 읽으려면 필요하다.
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${headingFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-[calc(4rem+max(env(safe-area-inset-bottom),0.75rem))] md:pb-0">
        <AuthSessionProvider session={session}>
          <QueryProvider>
            <NavBar />
            {children}
            <SiteFooter />
            <BottomNav />
          </QueryProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
