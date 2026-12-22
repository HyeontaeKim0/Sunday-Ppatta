import type { Metadata, Viewport } from "next";
import { Black_Han_Sans, Geist, Geist_Mono } from "next/font/google";
import NavBar from "@/components/navBar/NavBar";
import BottomNav from "@/components/navBar/BottomNav";
import SiteFooter from "@/components/common/SiteFooter";

import { AuthSessionProvider } from "@/components/auth/session-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { findTeam, TEAM_COOKIE } from "@/lib/utils/teams";
import { SPLASH_SCREENS } from "@/lib/splash";
import { getSiteUrl } from "@/lib/utils/siteUrl";
import "./globals.css";

const SITE_DESCRIPTION =
  "응원하는 팀의 경기 일정과 예매 링크, 그리고 야구 커뮤니티.";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 제목 전용 글꼴. 한글 조각은 글자가 쓰일 때만 내려받는다.
const headingFont = Black_Han_Sans({
  variable: "--font-heading",
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "PPATTA",
    template: "%s - PPATTA",
  },
  description: SITE_DESCRIPTION,
  // 아이폰 홈 화면에 추가할 때 아이콘 밑에 붙는 이름
  appleWebApp: {
    title: "PPATTA",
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
    siteName: "PPATTA",
    title: "PPATTA",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "PPATTA",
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
  const team = findTeam(
    session?.user?.team ?? (await cookies()).get(TEAM_COOKIE)?.value,
  );

  return (
    <html
      lang="ko"
      style={team ? ({ "--team": team.color } as React.CSSProperties) : undefined}
      className={`${geistSans.variable} ${geistMono.variable} ${headingFont.variable} h-full antialiased`}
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
