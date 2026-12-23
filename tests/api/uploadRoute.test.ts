import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/upload/route";
import { auth } from "@/auth";
import {
  ImageValidationError,
  uploadBoardImage,
} from "@/lib/services/cloudinaryService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/services/cloudinaryService", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@/lib/services/cloudinaryService")
  >()),
  uploadBoardImage: vi.fn(),
}));

function upload(file?: File) {
  const form = new FormData();
  if (file) form.append("file", file);
  return POST(
    new Request("http://localhost/api/upload", { method: "POST", body: form }),
  );
}

const image = () => new File(["x"], "a.png", { type: "image/png" });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(auth).mockResolvedValue({ user: { id: "u1" } } as never);
});

describe("POST /api/upload", () => {
  it("로그인하지 않았으면 401", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    expect((await upload(image())).status).toBe(401);
    expect(uploadBoardImage).not.toHaveBeenCalled();
  });

  it("파일이 없으면 400", async () => {
    expect((await upload()).status).toBe(400);
  });

  it("성공하면 주소를 돌려준다", async () => {
    vi.mocked(uploadBoardImage).mockResolvedValue("https://img/1.png");
    const res = await upload(image());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: "https://img/1.png" });
  });

  it("형식·크기 오류는 400이고 사유를 그대로 알린다", async () => {
    vi.mocked(uploadBoardImage).mockRejectedValue(
      new ImageValidationError("이미지는 5MB 이하만 업로드할 수 있습니다."),
    );
    const res = await upload(image());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "이미지는 5MB 이하만 업로드할 수 있습니다.",
    });
  });

  it("문구가 비슷해도 검증 오류가 아니면 500이고 내부 메시지를 숨긴다", async () => {
    vi.mocked(uploadBoardImage).mockRejectedValue(
      new Error("Cloudinary environment variables are not configured. 5MB"),
    );
    const res = await upload(image());
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "이미지 업로드에 실패했습니다.",
    });
  });
});
