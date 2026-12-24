"use client";

import { useEffect, useRef, useState } from "react";
import {
  floorOf,
  floorsOf,
  INSIDE_METERS,
  PREVIEW_COUNT,
  type PlaceTab,
} from "@/lib/stadium/places";
import DevIdCopyButton from "./DevIdCopyButton";
import FloorChips from "./FloorChips";
import PlaceList from "./PlaceList";
import PlaceTabs from "./PlaceTabs";
import { useStadiumPlaces } from "./useStadiumPlaces";

/**
 * 구장 지도와 먹거리. 좌표를 직접 갖지 않고 구장 이름을 카카오에서 검색해 찾는다.
 * 구장 중심에서 가까운 매장은 "구장 내부", 먼 곳은 "구장 주변"으로 나눠 보여 준다.
 * 키가 없거나 불러오지 못하면 아무것도 그리지 않는다.
 *
 * 이 컴포넌트는 선택·탭·층·펼침 같은 화면 상태만 맡는다. 지도 로딩과 검색은
 * useStadiumPlaces, 층·위치 계산은 lib/stadium/places.ts에 있다.
 */
export default function StadiumMap({ stadiumName }: { stadiumName: string }) {
  // 지도의 마커를 누르면 목록의 같은 항목을 선택하고 화면에 보이게 한다.
  const markerClick = useRef<(id: string) => void>(() => {});
  const {
    key,
    mapEl,
    origin,
    places,
    failed,
    touch,
    interactive,
    showMarkers,
    setInteractive,
  } = useStadiumPlaces(stadiumName, (id) => markerClick.current(id));

  const [selected, setSelected] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<PlaceTab>("inside");
  const [floor, setFloor] = useState("");
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const mounted = useRef(false);

  const inside = places.filter((place) => place.meters <= INSIDE_METERS);
  const outside = places.filter((place) => place.meters > INSIDE_METERS);
  // 구장 내부에서는 층으로 거를 수 있다. 층을 알 수 없는 매장은 "전체"에서만 보인다.
  const floors = floorsOf(inside);
  const current =
    tab === "outside"
      ? outside
      : floor
        ? inside.filter((place) => floorOf(place) === floor)
        : inside;

  // 탭·결과·선택이 바뀌면 지도의 마커를 다시 그린다.
  useEffect(() => {
    showMarkers(current, selected);
  }, [tab, places, selected, floor]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    markerClick.current = (id) => {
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
              onClick={() => setInteractive(!interactive)}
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
          <PlaceTabs
            tab={tab}
            counts={
              places.length > 0
                ? { inside: inside.length, outside: outside.length }
                : null
            }
            onChange={(value) => {
              setTab(value);
              setFloor("");
              setExpanded(false);
              setSelected("");
            }}
          />
          {tab === "inside" && floors.length > 1 && (
            <FloorChips
              floors={floors}
              floor={floor}
              onChange={(value) => {
                setFloor(value);
                setExpanded(false);
                setSelected("");
              }}
            />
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
        <PlaceList
          places={expanded ? current : current.slice(0, PREVIEW_COUNT)}
          selected={selected}
          showDistance={tab === "outside"}
          origin={origin}
          originName={stadiumName}
          listRef={listRef}
          onSelect={(id) => setSelected(selected === id ? "" : id)}
        />
      )}
      {tab === "inside" && <DevIdCopyButton places={inside} />}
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
