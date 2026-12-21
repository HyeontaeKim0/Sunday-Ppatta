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
    setImage: (image: unknown) => void;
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
 * 구장 지도와 주변 맛집. 좌표를 직접 갖지 않고 구장 이름을 카카오에서 검색해 찾는다.
 * 키가 없거나 불러오지 못하면 아무것도 그리지 않는다(아래 지도 링크가 대신한다).
 */
export default function StadiumMap({ stadiumName }: { stadiumName: string }) {
  const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
  const mapEl = useRef<HTMLDivElement>(null);
  const panTo = useRef<(place: KakaoPlace) => void>(() => {});
  const [places, setPlaces] = useState<KakaoPlace[]>([]);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState("");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!key || !mapEl.current) return;
    let cancelled = false;

    loadSdk(key)
      .then((maps) => {
        if (cancelled || !mapEl.current) return;
        const search = new maps.services.Places();

        search.keywordSearch(stadiumName, (stadiums, status) => {
          if (cancelled || status !== maps.services.Status.OK || !mapEl.current) {
            if (!cancelled) setFailed(true);
            return;
          }
          const center = new maps.LatLng(
            Number(stadiums[0].y),
            Number(stadiums[0].x),
          );
          const map = new maps.Map(mapEl.current, { center, level: 4 });
          new maps.Marker({ map, position: center, title: stadiumName });

          const bounds = new maps.LatLngBounds();
          bounds.extend(center);
          const found: KakaoPlace[] = [];
          panTo.current = (place) =>
            map.panTo(new maps.LatLng(Number(place.y), Number(place.x)));

          // 검색은 한 번에 15곳까지라 다음 페이지를 이어 받는다(카카오 상한 3페이지, 45곳).
          // nextPage()를 부르면 같은 콜백이 다음 결과로 다시 불린다.
          search.keywordSearch(
            "맛집",
            (data, foodStatus, pagination) => {
              if (cancelled || foodStatus !== maps.services.Status.OK) return;
              for (const place of data) {
                const position = new maps.LatLng(Number(place.y), Number(place.x));
                bounds.extend(position);
                new maps.Marker({ map, position, title: place.place_name });
              }
              found.push(...data);
              map.setBounds(bounds);
              setPlaces([...found]);
              if (pagination.hasNextPage) pagination.nextPage();
            },
            {
              location: center,
              radius: 1000,
              sort: maps.services.SortBy.DISTANCE,
              size: 15,
            },
          );
        });
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [key, stadiumName]);

  if (!key || failed) return null;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={mapEl}
        className="h-64 w-full rounded-xl border border-[#d4d4d4] bg-[#f5f5f5]"
        aria-label={`${stadiumName} 주변 지도`}
      />
      {places.length > 0 && (
        <ul className="flex flex-col divide-y divide-[#e5e5e5] overflow-hidden rounded-xl border border-[#e5e5e5] bg-white">
          {(expanded ? places : places.slice(0, PREVIEW_COUNT)).map((place) => (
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
                    {place.category_name.split(" > ").slice(-1)[0]} ·{" "}
                    {place.distance}m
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
      {places.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="w-full rounded-xl border border-[#d4d4d4] bg-white py-2.5 text-sm font-semibold text-[#333333]"
        >
          {expanded ? "접기" : `맛집 ${places.length - PREVIEW_COUNT}곳 더보기`}
        </button>
      )}
    </div>
  );
}
