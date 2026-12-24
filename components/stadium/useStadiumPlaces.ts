import { useCallback, useEffect, useRef, useState } from "react";
import { createPlaceSearch, loadSdk, type KakaoPlace } from "@/lib/kakao/maps";
import {
  distanceMeters,
  SURROUND_OFFSETS,
  type Place,
} from "@/lib/stadium/places";

/**
 * 구장 지도와 그 둘레의 맛집을 카카오에서 불러온다. 좌표를 직접 갖지 않고
 * 구장 이름(검색어)으로 찾는다. 지도 위의 마커를 누르면 onMarkerClick이 불린다.
 * 키가 없으면 아무것도 하지 않는다(key가 비어 있는 채로 돌려준다).
 */
export function useStadiumPlaces(
  stadiumName: string,
  onMarkerClick: (id: string) => void,
) {
  const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
  const mapEl = useRef<HTMLDivElement>(null);
  const markersApi = useRef<(list: Place[], focusId: string) => void>(() => {});
  const interactiveApi = useRef<(on: boolean) => void>(() => {});
  // 지도 안에서 불리는 함수가 항상 최신 onMarkerClick을 쓰도록 ref에 담아 둔다.
  const clickRef = useRef(onMarkerClick);
  const [places, setPlaces] = useState<Place[]>([]);
  const [failed, setFailed] = useState(false);
  // 길찾기 링크의 출발지로 쓰는 구장 좌표
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  // 터치 기기에서는 지도를 기본으로 고정한다. 지도 위에서 시작한 스크롤이 지도만 움직여서
  // 페이지가 안 내려가기 때문이다.
  const [touch, setTouch] = useState(false);
  const [interactive, setInteractiveState] = useState(true);

  useEffect(() => {
    clickRef.current = onMarkerClick;
  });

  useEffect(() => {
    if (!key || !mapEl.current) return;
    let cancelled = false;

    loadSdk(key)
      .then(async (maps) => {
        if (cancelled || !mapEl.current) return;
        const run = createPlaceSearch(maps);

        const stadiums = await run(stadiumName, {}, false);
        if (cancelled || !mapEl.current) return;
        if (stadiums.length === 0) return setFailed(true);

        // 이름이 정확히 같은 장소를 우선한다(비슷한 이름이 여러 곳 잡히는 구장 대비).
        const main =
          stadiums.find((place) => place.place_name === stadiumName) ??
          stadiums[0];
        const lat = Number(main.y);
        const lng = Number(main.x);
        const center = new maps.LatLng(lat, lng);
        const map = new maps.Map(mapEl.current, { center, level: 4 });
        new maps.Marker({ map, position: center, title: stadiumName });
        // 선택한 매장과 함께 보일 때 어느 핀이 구장인지 알 수 있게 라벨을 단다.
        new maps.CustomOverlay({
          map,
          position: center,
          yAnchor: 3.1,
          content:
            '<div style="padding:2px 8px;border-radius:9999px;background:#111;color:#fff;font-size:11px;font-weight:600;white-space:nowrap">구장</div>',
        });
        setOrigin({ lat, lng });
        interactiveApi.current = (on) => {
          map.setDraggable(on);
          map.setZoomable(on);
        };
        if (window.matchMedia("(pointer: coarse)").matches) {
          interactiveApi.current(false);
          setTouch(true);
          setInteractiveState(false);
        }

        let markers: { setMap: (map: unknown) => void }[] = [];
        let line: { setMap: (map: unknown) => void } | null = null;
        markersApi.current = (list, focusId) => {
          markers.forEach((marker) => marker.setMap(null));
          line?.setMap(null);
          line = null;
          const bounds = new maps.LatLngBounds();
          bounds.extend(center);
          // 매장을 고르면 그 매장 하나만 보여 준다. 고르지 않으면 전부 보여 준다.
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
              clickRef.current(place.id),
            );
            return marker;
          });
          if (focus) {
            // 구장과 매장이 한 화면에 들어오게 맞추고, 둘을 점선으로 이어 거리를 보여 준다.
            line = new maps.Polyline({
              map,
              path: [center, new maps.LatLng(Number(focus.y), Number(focus.x))],
              strokeWeight: 3,
              strokeColor: "#555555",
              strokeOpacity: 0.8,
              strokeStyle: "dash",
            });
            map.setBounds(bounds, 30, 30, 30, 30);
            // 구장 안 매장처럼 서로 너무 가까우면 지나치게 확대되므로 한도를 둔다.
            if (map.getLevel() < 3) map.setLevel(3);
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

  /** 지도의 마커를 list로 다시 그린다. focusId가 있으면 그 매장 하나만 보여 준다. */
  const showMarkers = useCallback(
    (list: Place[], focusId: string) => markersApi.current(list, focusId),
    [],
  );

  /** 지도를 손으로 움직일 수 있게(true) 또는 고정(false). */
  const setInteractive = useCallback((on: boolean) => {
    interactiveApi.current(on);
    setInteractiveState(on);
  }, []);

  return {
    key,
    mapEl,
    origin,
    places,
    failed,
    touch,
    interactive,
    showMarkers,
    setInteractive,
  };
}
