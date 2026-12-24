import type { Ref } from "react";
import {
  directionsUrl,
  stadiumSpot,
  walkMinutes,
  type Place,
} from "@/lib/stadium/places";

/**
 * 매장 목록. 항목을 누르면 onSelect(id)가 불린다. showDistance면 구장에서의 거리를 보여 주고,
 * 선택한 매장 밑에는 거리·도보 시간·길찾기 링크를 펼친다(origin이 있을 때).
 */
export default function PlaceList({
  places,
  selected,
  showDistance,
  origin,
  originName,
  listRef,
  onSelect,
}: {
  places: Place[];
  selected: string;
  showDistance: boolean;
  /** 구장 좌표와 이름. 길찾기 출발지로 쓴다. */
  origin: { lat: number; lng: number } | null;
  originName: string;
  listRef: Ref<HTMLUListElement>;
  onSelect: (id: string) => void;
}) {
  return (
    <ul
      ref={listRef}
      className="flex flex-col divide-y divide-[#e5e5e5] overflow-hidden rounded-xl border border-[#e5e5e5] bg-white"
    >
      {places.map((place) => {
        const spot = stadiumSpot(place);
        return (
          <li key={place.id} id={`place-${place.id}`} className="scroll-mt-80">
            <button
              type="button"
              onClick={() => onSelect(place.id)}
              className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left ${
                selected === place.id ? "bg-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold">
                  {place.place_name}
                </span>
                {process.env.NODE_ENV === "development" && (
                  <span className="text-[10px] text-[#d33]">ID {place.id}</span>
                )}
                <span className="truncate text-xs text-[#737373]">
                  {place.category_name.split(" > ").slice(-1)[0]}
                  {showDistance ? ` · ${place.meters}m` : spot && ` · ${spot}`}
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
            {showDistance && selected === place.id && origin && (
              <div className="flex items-center justify-between gap-3 bg-[#f5f5f5] px-3 pb-2.5 text-xs text-[#555555]">
                <span>
                  구장에서 직선 {place.meters}m · 도보 약{" "}
                  {walkMinutes(place.meters)}분
                </span>
                <a
                  href={directionsUrl(
                    { name: originName, ...origin },
                    {
                      name: place.place_name,
                      lat: Number(place.y),
                      lng: Number(place.x),
                    },
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 font-semibold underline"
                >
                  길찾기
                </a>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
