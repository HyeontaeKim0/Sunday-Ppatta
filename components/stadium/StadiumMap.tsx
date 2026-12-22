"use client";

import { useEffect, useRef, useState } from "react";

// 카카오맵 SDK는 타입 패키지가 없어 쓰는 부분만 최소로 적는다.
type LatLng = unknown;
type KakaoMaps = {
  load: (callback: () => void) => void;
  LatLng: new (lat: number, lng: number) => LatLng;
  LatLngBounds: new () => { extend: (point: LatLng) => void };
  Map: new (
    el: HTMLElement,
    options: { center: LatLng; level: number },
  ) => { panTo: (point: LatLng) => void; setBounds: (b: unknown) => void };
  Marker: new (options: { map: unknown; position: LatLng; title?: string }) => {
    setMap: (map: unknown) => void;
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

/** 두 좌표 사이 거리(미터). */
function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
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
    const ready = () => window.kakao!.maps.load(() => resolve(window.kakao!.maps));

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
  const panTo = useRef<(place: KakaoPlace) => void>(() => {});
  const showMarkers = useRef<(list: Place[]) => void>(() => {});
  const [places, setPlaces] = useState<Place[]>([]);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<Tab>("inside");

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
        panTo.current = (place) =>
          map.panTo(new maps.LatLng(Number(place.y), Number(place.x)));

        let markers: { setMap: (map: unknown) => void }[] = [];
        showMarkers.current = (list) => {
          markers.forEach((marker) => marker.setMap(null));
          const bounds = new maps.LatLngBounds();
          bounds.extend(center);
          markers = list.map((place) => {
            const position = new maps.LatLng(Number(place.y), Number(place.x));
            bounds.extend(position);
            return new maps.Marker({ map, position, title: place.place_name });
          });
          map.setBounds(bounds);
        };

        const byId = new Map<string, Place>();
        const add = (data: KakaoPlace[]) => {
          for (const place of data) {
            byId.set(place.id, {
              ...place,
              meters: distanceMeters(lat, lng, Number(place.y), Number(place.x)),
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
  const current = tab === "inside" ? inside : outside;

  // 탭이 바뀌거나 결과가 늘면 지도의 마커를 현재 탭 것으로 바꾼다.
  useEffect(() => {
    showMarkers.current(current);
  }, [tab, places]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!key || failed) return null;

  const tabButton = (value: Tab, label: string, count: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === value}
      onClick={() => {
        setTab(value);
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
      <div role="tablist" className="flex rounded-full bg-[#e8eaee] p-0.5">
        {tabButton("inside", "구장 내부", inside.length)}
        {tabButton("outside", "구장 주변", outside.length)}
      </div>
      <div
        ref={mapEl}
        className="h-64 w-full rounded-xl border border-[#d4d4d4] bg-[#f5f5f5]"
        aria-label={`${stadiumName} 지도`}
      />
      {places.length > 0 && current.length === 0 && (
        <p className="rounded-xl border border-[#e5e5e5] bg-white px-4 py-6 text-center text-sm text-[#737373]">
          {tab === "inside"
            ? "지도에서 구장 안 매장을 찾지 못했어요."
            : "구장 주변 식당을 찾지 못했어요."}
        </p>
      )}
      {current.length > 0 && (
        <ul className="flex flex-col divide-y divide-[#e5e5e5] overflow-hidden rounded-xl border border-[#e5e5e5] bg-white">
          {(expanded ? current : current.slice(0, PREVIEW_COUNT)).map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(place.id);
                  panTo.current(place);
                }}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left ${
                  selected === place.id ? "bg-[#f5f5f5]" : ""
                }`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold">
                    {place.place_name}
                  </span>
                  <span className="truncate text-xs text-[#737373]">
                    {place.category_name.split(" > ").slice(-1)[0]}
                    {tab === "outside" && ` · ${place.meters}m`}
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
          ))}
        </ul>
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
