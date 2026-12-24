// 카카오맵 SDK는 타입 패키지가 없어 쓰는 부분만 최소로 적는다.
type LatLng = unknown;

export type KakaoPagination = { hasNextPage: boolean; nextPage: () => void };

export type KakaoPlace = {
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

export type KakaoMaps = {
  load: (callback: () => void) => void;
  LatLng: new (lat: number, lng: number) => LatLng;
  LatLngBounds: new () => { extend: (point: LatLng) => void };
  Map: new (
    el: HTMLElement,
    options: { center: LatLng; level: number },
  ) => {
    setCenter: (point: LatLng) => void;
    setLevel: (level: number) => void;
    setBounds: (
      b: unknown,
      top?: number,
      right?: number,
      bottom?: number,
      left?: number,
    ) => void;
    getLevel: () => number;
    setDraggable: (draggable: boolean) => void;
    setZoomable: (zoomable: boolean) => void;
  };
  Marker: new (options: { map: unknown; position: LatLng; title?: string }) => {
    setMap: (map: unknown) => void;
  };
  Polyline: new (options: {
    map: unknown;
    path: LatLng[];
    strokeWeight?: number;
    strokeColor?: string;
    strokeOpacity?: number;
    strokeStyle?: string;
  }) => { setMap: (map: unknown) => void };
  CustomOverlay: new (options: {
    map: unknown;
    position: LatLng;
    content: string;
    yAnchor?: number;
  }) => { setMap: (map: unknown) => void };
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

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps };
  }
}

const SDK_ID = "kakao-map-sdk";

/** 카카오맵 SDK 스크립트를 한 번만 넣고, 준비되면 maps 객체를 돌려준다. */
export function loadSdk(key: string): Promise<KakaoMaps> {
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
 * 키워드 검색 함수를 만든다. 결과를 모아서 돌려주고, allPages면
 * 카카오 상한(3페이지, 45곳)까지 이어 받는다.
 */
export function createPlaceSearch(maps: KakaoMaps) {
  const search = new maps.services.Places();
  return (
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
}
