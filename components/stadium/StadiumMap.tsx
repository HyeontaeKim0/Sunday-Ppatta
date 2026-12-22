"use client";

import { useEffect, useRef, useState } from "react";
import { STADIUM_SPOTS } from "@/lib/stadium/spots";

// 카카오맵 SDK는 타입 패키지가 없어 쓰는 부분만 최소로 적는다.
type LatLng = unknown;
type KakaoMaps = {
  load: (callback: () => void) => void;
  LatLng: new (lat: number, lng: number) => LatLng;
  LatLngBounds: new () => { extend: (point: LatLng) => void };
  Map: new (
    el: HTMLElement,
    options: { center: LatLng; level: number },
  ) => {
    setCenter: (point: LatLng) => void;
    setLevel: (level: number) => void;
    setBounds: (b: unknown) => void;
    setDraggable: (draggable: boolean) => void;
    setZoomable: (zoomable: boolean) => void;
  };
  Marker: new (options: { map: unknown; position: LatLng; title?: string }) => {
    setMap: (map: unknown) => void;
  };
  event: {
    addListener: (target: unknown, type: string, handler: () => void) => void;
  };
  services: {
    Places: new () => {
      keywordSearch: (
        keyword: string,
        callback: (
          data: KakaoPlace[],
          status: string,
          pagination: KakaoPagination,
        ) => void,
        options?: Record<string, unknown>,
      ) => void;
    };
    Status: { OK: string };
    SortBy: { DISTANCE: string };
  };
};
type KakaoPagination = { hasNextPage: boolean; nextPage: () => void };
type KakaoPlace = {
  id: string;
  place_name: string;
  category_name: string;
  distance: string;
  place_url: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
};

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps };
  }
}

const SDK_ID = "kakao-map-sdk";
const PREVIEW_COUNT = 5;
// 구장 중심에서 이 거리 안이면 구장 안 매장으로 본다. 9개 구장의 검색 결과를 보면
// 구장 안 매장은 130m 안에 모여 있고 그다음은 100m 넘게 비어 있다.
const INSIDE_METERS = 140;
// 카카오 검색은 한 번에 최대 45곳이라 구장 안 매장이 많으면 바깥이 안 보인다.
// 구장 둘레의 네 곳에서도 따로 찾아 합친다.
const SURROUND_OFFSETS = [
  [0.003, 0],
  [-0.003, 0],
  [0, 0.004],
  [0, -0.004],
] as const;

type Place = KakaoPlace & { meters: number };
type Tab = "inside" | "outside";

/**
 * 구장 안 매장의 층·위치. 카카오 검색 API는 층을 주지 않아 보정 표(lib/stadium/spots.ts)를
 * 먼저 보고, 표에 없으면 매장 이름에 적힌 말(예: "버터우드커피 3층 3루")로 대신한다.
 */
const FLOOR_RE = /((?:지하\s?|B)?\d+)층/;
const SIDE_RE = /([13]루|외야|중앙)/;

/** 층 이름("3층", "B1층"). 알 수 없으면 빈 문자열. 지하는 B로 통일한다. */
function floorOf(place: KakaoPlace) {
  const listed = STADIUM_SPOTS[place.id]?.floor;
  if (listed) return listed;
  const raw = place.place_name.match(FLOOR_RE)?.[1];
  return raw ? `${raw.replace(/\s/g, "").replace("지하", "B")}층` : "";
}

/** 층 정렬용 숫자. 지하(B)는 음수라 위층보다 앞에 온다. */
function floorOrder(floor: string) {
  const n = parseInt(floor.replace(/\D/g, ""), 10);
  return floor.startsWith("B") ? -n : n;
}

function stadiumSpot(place: KakaoPlace) {
  const side =
    STADIUM_SPOTS[place.id]?.side || place.place_name.match(SIDE_RE)?.[1];
  return [floorOf(place), side].filter(Boolean).join(" · ");
}

/** 두 좌표 사이 거리(미터). */
function distanceMeters(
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

function loadSdk(key: string): Promise<KakaoMaps> {
  return new Promise((resolve, reject) => {
    const ready = () =>
      window.kakao!.maps.load(() => resolve(window.kakao!.maps));

    if (window.kakao?.maps) return ready();

    const existing = document.getElementById(SDK_ID);
    if (existing) {
      existing.addEventListener("load", ready);
      existing.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.id = SDK_ID;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${key}&libraries=services&autoload=false`;
    script.onload = ready;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

/**
 * 구장 지도와 먹거리. 좌표를 직접 갖지 않고 구장 이름을 카카오에서 검색해 찾는다.
 * 구장 중심에서 가까운 매장은 "구장 내부", 먼 곳은 "구장 주변"으로 나눠 보여 준다.
 * 키가 없거나 불러오지 못하면 아무것도 그리지 않는다(아래 지도 링크가 대신한다).
 */
export default function StadiumMap({ stadiumName }: { stadiumName: string }) {
  const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
  const mapEl = useRef<HTMLDivElement>(null);
  const showMarkers = useRef<(list: Place[], focusId: string) => void>(
    () => {},
  );
  // 지도의 마커를 누르면 목록의 같은 항목을 선택하고 화면에 보이게 한다.
  const onMarkerClick = useRef<(id: string) => void>(() => {});
  // 지도를 손으로 움직일 수 있는지 바꾼다(터치 기기에서 페이지 스크롤을 막지 않으려고 쓴다).
  const setInteractive = useRef<(on: boolean) => void>(() => {});
  const [places, setPlaces] = useState<Place[]>([]);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<Tab>("inside");
  const [floor, setFloor] = useState("");
  const [copied, setCopied] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const mounted = useRef(false);
  // 터치 기기에서는 지도를 기본으로 고정한다. 지도 위에서 시작한 스크롤이 지도만 움직여서
  // 페이지가 안 내려가기 때문이다.
  const [touch, setTouch] = useState(false);
  const [interactive, setInteractiveState] = useState(true);

  useEffect(() => {
    if (!key || !mapEl.current) return;
    let cancelled = false;

    loadSdk(key)
      .then(async (maps) => {
        if (cancelled || !mapEl.current) return;
        const search = new maps.services.Places();

        // 검색 결과를 모아서 돌려준다. allPages면 카카오 상한(3페이지, 45곳)까지 이어 받는다.
        const run = (
          keyword: string,
          options: Record<string, unknown>,
          allPages: boolean,
        ) =>
          new Promise<KakaoPlace[]>((resolve) => {
            const found: KakaoPlace[] = [];
            search.keywordSearch(
              keyword,
              (data, status, pagination) => {
                if (status !== maps.services.Status.OK) return resolve(found);
                found.push(...data);
                if (allPages && pagination.hasNextPage) pagination.nextPage();
                else resolve(found);
              },
              options,
            );
          });

        const stadiums = await run(stadiumName, {}, false);
        if (cancelled || !mapEl.current) return;
        if (stadiums.length === 0) return setFailed(true);

        const lat = Number(stadiums[0].y);
        const lng = Number(stadiums[0].x);
        const center = new maps.LatLng(lat, lng);
        const map = new maps.Map(mapEl.current, { center, level: 4 });
        new maps.Marker({ map, position: center, title: stadiumName });
        setInteractive.current = (on) => {
          map.setDraggable(on);
          map.setZoomable(on);
        };
        if (window.matchMedia("(pointer: coarse)").matches) {
          setInteractive.current(false);
          setTouch(true);
          setInteractiveState(false);
        }

        let markers: { setMap: (map: unknown) => void }[] = [];
        showMarkers.current = (list, focusId) => {
          markers.forEach((marker) => marker.setMap(null));
          const bounds = new maps.LatLngBounds();
          bounds.extend(center);
          // 매장을 고르면 그 매장 하나만 크게 보여 준다. 고르지 않으면 전부 보여 준다.
          const focus = list.find((place) => place.id === focusId);
          markers = (focus ? [focus] : list).map((place) => {
            const position = new maps.LatLng(Number(place.y), Number(place.x));
            bounds.extend(position);
            const marker = new maps.Marker({
              map,
              position,
              title: place.place_name,
            });
            maps.event.addListener(marker, "click", () =>
              onMarkerClick.current(place.id),
            );
            return marker;
          });
          if (focus) {
            map.setCenter(new maps.LatLng(Number(focus.y), Number(focus.x)));
            map.setLevel(2);
          } else {
            map.setBounds(bounds);
          }
        };

        const byId = new Map<string, Place>();
        const add = (data: KakaoPlace[]) => {
          for (const place of data) {
            byId.set(place.id, {
              ...place,
              meters: distanceMeters(
                lat,
                lng,
                Number(place.y),
                Number(place.x),
              ),
            });
          }
          if (!cancelled) {
            setPlaces([...byId.values()].sort((a, b) => a.meters - b.meters));
          }
        };

        add(
          await run(
            "맛집",
            {
              location: center,
              radius: 1000,
              sort: maps.services.SortBy.DISTANCE,
              size: 15,
            },
            true,
          ),
        );
        for (const [dLat, dLng] of SURROUND_OFFSETS) {
          if (cancelled) return;
          add(
            await run(
              "맛집",
              {
                location: new maps.LatLng(lat + dLat, lng + dLng),
                radius: 400,
                sort: maps.services.SortBy.DISTANCE,
                size: 15,
              },
              false,
            ),
          );
        }
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [key, stadiumName]);

  const inside = places.filter((place) => place.meters <= INSIDE_METERS);
  const outside = places.filter((place) => place.meters > INSIDE_METERS);
  // 구장 내부에서는 층으로 거를 수 있다. 층을 알 수 없는 매장은 "전체"에서만 보인다.
  const floors = [...new Set(inside.map(floorOf).filter(Boolean))].sort(
    (a, b) => floorOrder(a) - floorOrder(b),
  );
  const current =
    tab === "outside"
      ? outside
      : floor
        ? inside.filter((place) => floorOf(place) === floor)
        : inside;

  // 탭·결과·선택이 바뀌면 지도의 마커를 다시 그린다.
  useEffect(() => {
    showMarkers.current(current, selected);
  }, [tab, places, selected, floor]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    onMarkerClick.current = (id) => {
      const index = current.findIndex((place) => place.id === id);
      if (index < 0) return;
      setSelected(id);
      if (index >= PREVIEW_COUNT) setExpanded(true);
      // 펼쳐진 뒤에 그려진 항목으로 스크롤한다.
      requestAnimationFrame(() =>
        document
          .getElementById(`place-${id}`)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      );
    };
  });

  // 층·탭을 바꾸면 목록이 새로 시작하니, 아래로 내려가 있었다면 목록 맨 위(고정 영역 바로 아래)로 올린다.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    // 목록이 짧아지면 브라우저가 스크롤 위치를 따로 보정하므로, 그 뒤에 두 번 맞춘다.
    const align = () => {
      const list = listRef.current;
      const bar = barRef.current;
      if (!list || !bar) return;
      const gap =
        list.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
      if (gap < 0) window.scrollBy({ top: gap - 8, behavior: "instant" });
    };
    const frame = requestAnimationFrame(align);
    const timer = setTimeout(align, 150);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [floor, tab]);

  if (!key || failed) return null;

  const tabButton = (value: Tab, label: string, count: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === value}
      onClick={() => {
        setTab(value);
        setFloor("");
        setExpanded(false);
        setSelected("");
      }}
      className={`flex-1 rounded-full py-1.5 text-center text-[13px] font-semibold transition-colors ${
        tab === value
          ? "bg-white text-signature shadow-sm"
          : "text-[#6b7684] hover:text-[#191f28]"
      }`}
    >
      {label}
      {places.length > 0 && (
        <span className="ml-1 font-medium opacity-60">{count}</span>
      )}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {/* 지도·탭·층 칩이 상단바(56px) 아래에 붙어, 목록을 내려도 계속 보이고 바로 전환할 수 있다. */}
      <div
        ref={barRef}
        className="sticky top-14 z-30 -mx-4 flex flex-col gap-2 bg-[#f5f6f8] px-4 pb-2 pt-1 md:-mx-6 md:px-6"
      >
        <div className="relative">
          <div
            ref={mapEl}
            className={`h-[20vh] min-h-24 max-h-40 w-full ${
              touch && !interactive ? "touch-pan-y" : ""
            } rounded-xl border border-[#d4d4d4] bg-[#f5f5f5]`}
            aria-label={`${stadiumName} 지도`}
          />
          {touch && (
            <button
              type="button"
              onClick={() => {
                setInteractive.current(!interactive);
                setInteractiveState(!interactive);
              }}
              className="absolute bottom-2 left-2 z-10 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#333333] shadow"
            >
              {interactive ? "지도 고정" : "지도 움직이기"}
            </button>
          )}
          {selected && (
            <button
              type="button"
              onClick={() => setSelected("")}
              className="absolute right-2 top-2 z-10 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#333333] shadow"
            >
              전체 보기
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2 mt-5">
          <div role="tablist" className="flex rounded-full bg-[#e8eaee] p-0.5">
            {tabButton("inside", "구장 내부", inside.length)}
            {tabButton("outside", "구장 주변", outside.length)}
          </div>
          {tab === "inside" && floors.length > 1 && (
            <div
              role="tablist"
              aria-label="층"
              className="-mx-4 flex gap-1.5 mt-1 overflow-x-auto px-4 md:mx-0 md:px-0 [scrollbar-width:none]"
            >
              {["", ...floors].map((value) => (
                <button
                  key={value || "all"}
                  type="button"
                  role="tab"
                  aria-selected={floor === value}
                  onClick={() => {
                    setFloor(value);
                    setExpanded(false);
                    setSelected("");
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
                    floor === value
                      ? "border-signature bg-signature text-white"
                      : "border-[#d4d4d4] bg-white text-[#6b7684]"
                  }`}
                >
                  {value || "전체 층"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {places.length > 0 && current.length === 0 && (
        <p className="rounded-xl border border-[#e5e5e5] bg-white px-4 py-6 text-center text-sm text-[#737373]">
          {tab === "inside"
            ? "지도에서 구장 안 매장을 찾지 못했어요."
            : "구장 주변 식당을 찾지 못했어요."}
        </p>
      )}
      {current.length > 0 && (
        <ul
          ref={listRef}
          className="flex flex-col divide-y divide-[#e5e5e5] overflow-hidden rounded-xl border border-[#e5e5e5] bg-white"
        >
          {(expanded ? current : current.slice(0, PREVIEW_COUNT)).map(
            (place) => (
              <li
                key={place.id}
                id={`place-${place.id}`}
                className="scroll-mt-80"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelected(selected === place.id ? "" : place.id);
                  }}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left ${
                    selected === place.id ? "bg-[#f5f5f5]" : ""
                  }`}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">
                      {place.place_name}
                    </span>
                    {process.env.NODE_ENV === "development" && (
                      <span className="text-[10px] text-[#d33]">
                        ID {place.id}
                      </span>
                    )}
                    <span className="truncate text-xs text-[#737373]">
                      {place.category_name.split(" > ").slice(-1)[0]}
                      {tab === "outside"
                        ? ` · ${place.meters}m`
                        : stadiumSpot(place) && ` · ${stadiumSpot(place)}`}
                    </span>
                  </span>
                  <a
                    href={place.place_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 text-xs text-[#737373] underline"
                  >
                    상세
                  </a>
                </button>
              </li>
            ),
          )}
        </ul>
      )}
      {process.env.NODE_ENV === "development" &&
        tab === "inside" &&
        inside.length > 0 && (
          <button
            type="button"
            onClick={async () => {
              // 개발용: lib/stadium/spots.ts에 붙여 넣을 줄을 만든다. 층·위치는 사람이 채운다.
              const lines = inside.map(
                (place) =>
                  `  "${place.id}": { floor: "", side: "" }, // ${place.place_name}`,
              );
              await navigator.clipboard.writeText(lines.join("\n"));
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="w-full rounded-xl border border-dashed border-[#d33] py-2.5 text-xs font-semibold text-[#d33]"
          >
            {copied
              ? "복사됨"
              : `[개발용] 구장 내부 ${inside.length}곳 ID 복사`}
          </button>
        )}
      {current.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="w-full rounded-xl border border-[#d4d4d4] bg-white py-2.5 text-sm font-semibold text-[#333333]"
        >
          {expanded ? "접기" : `${current.length - PREVIEW_COUNT}곳 더보기`}
        </button>
      )}
    </div>
  );
}
