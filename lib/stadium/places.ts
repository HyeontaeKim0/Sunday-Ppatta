import type { KakaoPlace } from "@/lib/kakao/maps";
import { STADIUM_SPOTS } from "@/lib/stadium/spots";

export type Place = KakaoPlace & { meters: number };
export type PlaceTab = "inside" | "outside";

/** 목록에서 처음에 보여 주는 개수. 나머지는 "더보기"로 펼친다. */
export const PREVIEW_COUNT = 5;

// 구장 중심에서 이 거리 안이면 구장 안 매장으로 본다. 9개 구장의 검색 결과를 보면
// 구장 안 매장은 130m 안에 모여 있고 그다음은 100m 넘게 비어 있다.
export const INSIDE_METERS = 140;

// 카카오 검색은 한 번에 최대 45곳이라 구장 안 매장이 많으면 바깥이 안 보인다.
// 구장 둘레의 네 곳에서도 따로 찾아 합친다.
export const SURROUND_OFFSETS = [
  [0.003, 0],
  [-0.003, 0],
  [0, 0.004],
  [0, -0.004],
] as const;

/**
 * 구장 안 매장의 층·위치. 카카오 검색 API는 층을 주지 않아 보정 표(lib/stadium/spots.ts)를
 * 먼저 보고, 표에 없으면 매장 이름에 적힌 말(예: "버터우드커피 3층 3루")로 대신한다.
 */
const FLOOR_RE = /((?:지하\s?|B)?\d+)층/;
const SIDE_RE = /([13]루|외야|중앙)/;

/** 층 이름("3층", "B1층"). 알 수 없으면 빈 문자열. 지하는 B로 통일한다. */
export function floorOf(place: Pick<KakaoPlace, "id" | "place_name">) {
  const listed = STADIUM_SPOTS[place.id]?.floor;
  if (listed) return listed;
  const raw = place.place_name.match(FLOOR_RE)?.[1];
  return raw ? `${raw.replace(/\s/g, "").replace("지하", "B")}층` : "";
}

/** 층 정렬용 숫자. 지하(B)는 음수라 위층보다 앞에 온다. */
export function floorOrder(floor: string) {
  const n = parseInt(floor.replace(/\D/g, ""), 10);
  return floor.startsWith("B") ? -n : n;
}

/** "3층 · 3루"처럼 층과 위치를 합친 글자. 아무것도 모르면 빈 문자열. */
export function stadiumSpot(place: Pick<KakaoPlace, "id" | "place_name">) {
  const side =
    STADIUM_SPOTS[place.id]?.side || place.place_name.match(SIDE_RE)?.[1];
  return [floorOf(place), side].filter(Boolean).join(" · ");
}

/**
 * 직선 거리로 걸어서 걸리는 시간(분). 실제 길은 직선보다 돌아가므로 1.3배로 잡고,
 * 보행 속도는 분당 67m(시속 약 4km)로 본다. 어림값이라 화면에는 "약"을 붙인다.
 */
export function walkMinutes(straightMeters: number) {
  return Math.max(1, Math.round((straightMeters * 1.3) / 67));
}

type Point = { name: string; lat: number; lng: number };

/** 카카오맵 길찾기 주소(출발·도착을 모두 지정). 이름에 쓸 수 없는 문자는 공백으로 바꾼다. */
export function directionsUrl(from: Point, to: Point) {
  const part = ({ name, lat, lng }: Point) =>
    `${encodeURIComponent(name.replace(/[,/]/g, " ").trim())},${lat},${lng}`;
  return `https://map.kakao.com/link/from/${part(from)}/to/${part(to)}`;
}

/** 두 좌표 사이 거리(미터). */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.sqrt(a)));
}

/** 이 매장에 보여 줄 층 칩 목록(위에서 아래로 정렬). */
export function floorsOf(places: Pick<KakaoPlace, "id" | "place_name">[]) {
  return [...new Set(places.map(floorOf).filter(Boolean))].sort(
    (a, b) => floorOrder(a) - floorOrder(b),
  );
}
