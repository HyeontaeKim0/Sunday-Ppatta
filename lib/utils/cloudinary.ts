const CLOUDINARY_HOST = "res.cloudinary.com";

export function getCloudinaryCloudName(): string | undefined {
  return process.env.CLOUDINARY_CLOUD_NAME;
}

export function isCloudinaryImageUrl(url: string): boolean {
  const cloudName = getCloudinaryCloudName();
  if (!cloudName) {
    return false;
  }

  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === CLOUDINARY_HOST &&
      parsed.pathname.startsWith(`/${cloudName}/image/upload/`)
    );
  } catch {
    return false;
  }
}

export function getOptimizedCloudinaryUrl(
  url: string,
  options: { width?: number; height?: number } = {},
): string {
  if (!url.includes(`${CLOUDINARY_HOST}/`) || !url.includes("/upload/")) {
    return url;
  }

  const transforms = ["f_auto", "q_auto"];
  if (options.width) {
    transforms.unshift(`w_${options.width}`);
  }
  if (options.height) {
    transforms.unshift(`h_${options.height}`);
  }

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}

/** 링크 미리보기용. 1200×630으로 자르고(중요한 부분 기준) 모든 메신저가 읽는 JPG로 받는다. */
export function getOgCloudinaryUrl(url: string): string {
  if (!url.includes(`${CLOUDINARY_HOST}/`) || !url.includes("/upload/")) {
    return url;
  }

  return url.replace(
    "/upload/",
    "/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/",
  );
}

const BOARD_FOLDER = "soom/board/";

/**
 * 게시판 사진 주소에서 Cloudinary의 public_id를 꺼낸다. 우리가 올린 폴더의 사진이 아니면 null.
 * 예) .../image/upload/v123/soom/board/abc.jpg → soom/board/abc
 */
export function getBoardImagePublicId(url: string): string | null {
  if (!isCloudinaryImageUrl(url)) return null;

  try {
    const path = decodeURIComponent(new URL(url).pathname);
    const start = path.indexOf(`/${BOARD_FOLDER}`);
    if (start === -1) return null;

    const publicId = path.slice(start + 1).replace(/\.[a-z0-9]+$/i, "");
    return publicId.length > BOARD_FOLDER.length ? publicId : null;
  } catch {
    return null;
  }
}
