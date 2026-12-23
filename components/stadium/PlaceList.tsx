import type { Ref } from "react";
import { stadiumSpot, type Place } from "@/lib/stadium/places";

/** 매장 목록. 항목을 누르면 onSelect(id)가 불린다. showDistance면 구장에서의 거리를 보여 준다. */
export default function PlaceList({
  places,
  selected,
  showDistance,
  listRef,
  onSelect,
}: {
  places: Place[];
  selected: string;
  showDistance: boolean;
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
          </li>
        );
      })}
    </ul>
  );
}
