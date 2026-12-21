/* eslint-disable @next/next/no-img-element -- next/og는 next/image를 쓸 수 없다 */
import { ImageResponse } from "next/og";
import { loadCharacter, loadLogo, loadOgFont } from "@/lib/og/assets";
import { parseRanking } from "@/lib/predict/ranking";

const SIZE = { width: 1080, height: 1350 };

/** 저장·공유용 세로 순위 예언 카드 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const teams = parseRanking((await params).code);
  if (!teams) return new Response("Not found", { status: 404 });

  const [font, logo, characters] = await Promise.all([
    loadOgFont(),
    loadLogo(),
    Promise.all(teams.map((team) => loadCharacter(team.code))),
  ]);
  const [champion] = teams;

  const column = (rank: number, width: number, image: number) => {
    const team = teams[rank - 1];
    return (
      <div
        key={team.code}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width,
          paddingTop: 14,
          paddingBottom: 18,
          // 아래 모서리를 둥글리면 색 띠 끝이 말려 올라가서 위쪽만 둥글게 한다.
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          background: `${team.color}1f`,
          borderBottom: `10px solid ${team.color}`,
        }}
      >
        <img
          src={characters[rank - 1]}
          width={image}
          height={Math.round((image * 7) / 6)}
          alt=""
        />
        <div style={{ display: "flex", marginTop: 18, fontSize: 36 }}>
          {`${rank}위 ${team.short}`}
        </div>
      </div>
    );
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 48,
          background: "white",
          color: "#111111",
          fontFamily: "Black Han Sans",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            fontSize: 76,
          }}
        >
          내맘대로 2027 순위 예상
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 410,
            paddingLeft: 56,
            paddingRight: 40,
            borderRadius: 24,
            background: champion.color,
            color: "white",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* "삼성 라이온즈"는 두 줄로 크게 쓴다. */}
            {champion.name.split(" ").map((word) => (
              <div
                key={word}
                style={{ display: "flex", fontSize: 108, lineHeight: 1.15 }}
              >
                {word}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: 370,
              height: 370,
              borderRadius: 185,
              background: "white",
            }}
          >
            {/* 어깨까지 원 안에 들어오는 크기. 원 밖으로 잘리면 지저분해 보인다. */}
            <img src={characters[0]} width={252} height={294} alt="" />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {[2, 3, 4, 5].map((rank) => column(rank, 234, 150))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            borderTop: "5px dashed #111111",
            paddingTop: 8,
            fontSize: 30,
          }}
        >
          여기까지 가을야구
        </div>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {[6, 7, 8, 9, 10].map((rank) => column(rank, 186, 108))}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <img src={logo} width={80} height={100} alt="" />
          <div style={{ display: "flex", fontSize: 30, color: "#525252" }}>
            sundayppatta.vercel.app/predict
          </div>
        </div>
      </div>
    ),
    { ...SIZE, fonts: [font] },
  );
}
