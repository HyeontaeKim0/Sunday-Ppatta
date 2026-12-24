import { describe, expect, it } from "vitest";
import {
  directionsUrl,
  distanceMeters,
  floorOf,
  floorOrder,
  floorsOf,
  stadiumSpot,
  walkMinutes,
} from "@/lib/stadium/places";
import { STADIUM_SPOTS } from "@/lib/stadium/spots";

const unlisted = (place_name: string) => ({ id: "not-in-table", place_name });

describe("floorOf / stadiumSpot", () => {
  it("보정 표에 있으면 표의 값을 쓴다", () => {
    const [id, spot] = Object.entries(STADIUM_SPOTS).find(
      ([, value]) => value.floor && value.side,
    )!;
    expect(floorOf({ id, place_name: "아무 이름" })).toBe(spot.floor);
    expect(stadiumSpot({ id, place_name: "아무 이름" })).toBe(
      `${spot.floor} · ${spot.side}`,
    );
  });

  it("표에 없으면 매장 이름의 층과 위치로 대신한다", () => {
    expect(floorOf(unlisted("버터우드커피 3층 3루"))).toBe("3층");
    expect(stadiumSpot(unlisted("버터우드커피 3층 3루"))).toBe("3층 · 3루");
    expect(stadiumSpot(unlisted("노랑통닭 외야점"))).toBe("외야");
  });

  it("지하는 B로 통일한다", () => {
    expect(floorOf(unlisted("카페 지하 1층"))).toBe("B1층");
    expect(floorOf(unlisted("카페 지하1층"))).toBe("B1층");
  });

  it("아무 정보도 없으면 빈 문자열이다", () => {
    expect(floorOf(unlisted("그냥 가게"))).toBe("");
    expect(stadiumSpot(unlisted("그냥 가게"))).toBe("");
  });
});

describe("floorOrder / floorsOf", () => {
  it("지하가 가장 앞이고 위층일수록 뒤에 온다", () => {
    expect(
      ["3층", "B1층", "1층"].sort((a, b) => floorOrder(a) - floorOrder(b)),
    ).toEqual(["B1층", "1층", "3층"]);
  });

  it("층 칩 목록은 중복을 없애고 정렬하며 층을 모르는 매장은 뺀다", () => {
    const list = [
      unlisted("가 3층"),
      unlisted("나 1층"),
      unlisted("다 3층"),
      unlisted("라 층 모름"),
    ];
    expect(floorsOf(list)).toEqual(["1층", "3층"]);
  });
});

describe("distanceMeters", () => {
  it("같은 점은 0m다", () => {
    expect(distanceMeters(37.5, 127, 37.5, 127)).toBe(0);
  });

  it("위도 0.001도는 약 111m다", () => {
    const meters = distanceMeters(37.5, 127, 37.501, 127);
    expect(meters).toBeGreaterThan(105);
    expect(meters).toBeLessThan(117);
  });
});

describe("walkMinutes", () => {
  it("직선 거리를 1.3배 돌아가는 길로 보고 분당 67m로 계산한다", () => {
    expect(walkMinutes(670)).toBe(13);
    expect(walkMinutes(300)).toBe(6);
  });

  it("아주 가까워도 1분 미만으로 보여 주지 않는다", () => {
    expect(walkMinutes(10)).toBe(1);
  });
});

describe("directionsUrl", () => {
  it("출발·도착을 이름과 좌표로 담고, 이름의 쉼표·슬래시는 공백으로 바꾼다", () => {
    const url = directionsUrl(
      { name: "서울/구장", lat: 37.5, lng: 127.07 },
      { name: "치킨,맥주", lat: 37.51, lng: 127.08 },
    );

    expect(url).toBe(
      `https://map.kakao.com/link/from/${encodeURIComponent("서울 구장")},37.5,127.07/to/${encodeURIComponent("치킨 맥주")},37.51,127.08`,
    );
  });
});
