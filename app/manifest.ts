import { SERVICE_NAME } from "@/lib/brand";
import type { MetadataRoute } from "next";

/** 홈 화면에 추가했을 때 앱처럼 열리게 한다. 오프라인·알림(service worker)은 아직 없다. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SERVICE_NAME,
    short_name: SERVICE_NAME,
    description: "응원하는 팀의 경기 일정과 예매 링크, 그리고 야구 커뮤니티.",
    lang: "ko",
    start_url: "/home",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // 안드로이드가 원·둥근 사각형으로 잘라도 글자가 남도록 여백을 둔 그림
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
