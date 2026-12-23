import { ImageResponse } from "next/og";
import { SERVICE_NAME } from "@/lib/brand";
import { BRAND_COLOR, loadOgFont, OG_SIZE } from "@/lib/og/assets";
import { TEAMS } from "@/lib/utils/teams";

export const alt = `${SERVICE_NAME} - 우리 팀 경기 일정과 야구 팬 커뮤니티`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const font = await loadOgFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 96,
          paddingBottom: 64,
          background: "white",
          color: "#111111",
          fontFamily: "Black Han Sans",
        }}
      >
        <div style={{ display: "flex", fontSize: 200, color: BRAND_COLOR }}>
          {SERVICE_NAME}
        </div>
        <div style={{ display: "flex", fontSize: 46 }}>
          우리 팀 경기 일정과 야구 팬 커뮤니티
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {TEAMS.map((team) => (
            <div
              key={team.code}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 96,
                height: 96,
                borderRadius: 48,
                background: team.color,
                color: "white",
                fontSize: team.short.length <= 2 ? 34 : 28,
              }}
            >
              {team.short}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [font] },
  );
}
