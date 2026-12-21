import { ImageResponse } from "next/og";
import { loadCharacter, loadLogo, loadOgFont, OG_SIZE } from "@/lib/og/assets";
import { TEAMS } from "@/lib/utils/teams";

export const alt = "SUNDAY PPATTA - 우리 팀 경기 일정과 야구 팬 커뮤니티";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [font, logo, characters] = await Promise.all([
    loadOgFont(),
    loadLogo(),
    Promise.all(TEAMS.map((team) => loadCharacter(team.code))),
  ]);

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
          paddingTop: 48,
          paddingBottom: 40,
          background: "white",
          color: "#111111",
          fontFamily: "Black Han Sans",
        }}
      >
        <img src={logo} width={560} height={280} alt="" />
        <div style={{ display: "flex", fontSize: 46 }}>
          우리 팀 경기 일정과 야구 팬 커뮤니티
        </div>
        <div style={{ display: "flex" }}>
          {characters.map((src, i) => (
            <img key={i} src={src} width={112} height={131} alt="" />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [font] },
  );
}
