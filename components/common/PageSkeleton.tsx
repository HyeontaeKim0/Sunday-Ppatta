/**
 * 페이지를 서버에서 만드는 동안 먼저 보여 주는 뼈대 화면(loading.tsx에서 쓴다).
 * 탭을 누른 즉시 화면이 바뀌어 반응이 빠르게 느껴지게 한다.
 * 실제 페이지와 같은 바깥 틀(폭·여백)을 써서 내용이 채워질 때 화면이 튀지 않게 한다.
 */
function Block({ className }: { className: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-[#e5e7eb] ${className}`} />
  );
}

export default function PageSkeleton({
  wide = false,
  hero,
  cards = 4,
}: {
  /** 커뮤니티처럼 데스크톱에서 넓은 틀을 쓰는 페이지 */
  wide?: boolean;
  /** 제목 아래 큰 덩어리(지도·달력 등)의 높이 클래스. 없으면 생략 */
  hero?: string;
  /** 아래에 늘어놓을 카드 개수 */
  cards?: number;
}) {
  return (
    <div className="flex flex-1 font-sans w-full" aria-busy="true">
      <div
        className={`flex flex-col gap-3 w-full mx-auto px-4 py-5 md:py-10 md:px-6 ${
          wide ? "max-w-6xl" : "max-w-3xl"
        }`}
      >
        <Block className="h-7 w-40" />
        {hero && <Block className={`w-full ${hero}`} />}
        {Array.from({ length: cards }, (_, i) => (
          <Block key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  );
}
