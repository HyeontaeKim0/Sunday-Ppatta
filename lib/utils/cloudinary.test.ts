import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getBoardImagePublicId,
  getOgCloudinaryUrl,
  getOptimizedCloudinaryUrl,
  isCloudinaryImageUrl,
} from "@/lib/utils/cloudinary";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isCloudinaryImageUrl", () => {
  const valid =
    "https://res.cloudinary.com/mycloud/image/upload/v1/soom/board/abc.png";

  it("설정된 클라우드의 https 이미지 URL만 허용한다", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "mycloud");

    expect(isCloudinaryImageUrl(valid)).toBe(true);
  });

  it("다른 클라우드, http, 다른 호스트, 잘못된 값은 거부한다", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "mycloud");

    expect(
      isCloudinaryImageUrl(valid.replace("/mycloud/", "/other/")),
    ).toBe(false);
    expect(isCloudinaryImageUrl(valid.replace("https://", "http://"))).toBe(
      false,
    );
    expect(
      isCloudinaryImageUrl("https://evil.example.com/mycloud/image/upload/x.png"),
    ).toBe(false);
    expect(isCloudinaryImageUrl("not a url")).toBe(false);
  });

  it("CLOUDINARY_CLOUD_NAME이 없으면 항상 거부한다", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "");

    expect(isCloudinaryImageUrl(valid)).toBe(false);
  });
});

describe("getOptimizedCloudinaryUrl", () => {
  const url = "https://res.cloudinary.com/mycloud/image/upload/v1/a.png";

  it("Cloudinary URL에는 변환 옵션을 끼워 넣는다", () => {
    const result = getOptimizedCloudinaryUrl(url, { width: 400 });

    expect(result).toContain("/upload/");
    expect(result).toContain("w_400");
    expect(result).toContain("f_auto");
  });

  it("Cloudinary가 아닌 URL은 그대로 돌려준다", () => {
    expect(getOptimizedCloudinaryUrl("https://example.com/a.png")).toBe(
      "https://example.com/a.png",
    );
  });
});

describe("getOgCloudinaryUrl", () => {
  it("1200×630 JPG로 자르고, Cloudinary가 아니면 그대로 둔다", () => {
    expect(
      getOgCloudinaryUrl(
        "https://res.cloudinary.com/mycloud/image/upload/v1/a.png",
      ),
    ).toBe(
      "https://res.cloudinary.com/mycloud/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/v1/a.png",
    );
    expect(getOgCloudinaryUrl("https://example.com/a.png")).toBe(
      "https://example.com/a.png",
    );
  });
});

describe("getBoardImagePublicId", () => {
  const base = "https://res.cloudinary.com/mycloud/image/upload";

  it("게시판 폴더 사진의 public_id를 확장자 없이 꺼낸다", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "mycloud");

    expect(getBoardImagePublicId(`${base}/v123/soom/board/abc-1.jpg`)).toBe(
      "soom/board/abc-1",
    );
    expect(getBoardImagePublicId(`${base}/soom/board/xyz.webp`)).toBe(
      "soom/board/xyz",
    );
  });

  it("우리 폴더가 아니거나 다른 클라우드, 잘못된 주소는 null이다", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "mycloud");

    expect(getBoardImagePublicId(`${base}/v1/other/abc.jpg`)).toBeNull();
    expect(getBoardImagePublicId(`${base}/v1/soom/board/`)).toBeNull();
    expect(
      getBoardImagePublicId(
        "https://res.cloudinary.com/else/image/upload/v1/soom/board/a.jpg",
      ),
    ).toBeNull();
    expect(getBoardImagePublicId("not a url")).toBeNull();
  });
});
