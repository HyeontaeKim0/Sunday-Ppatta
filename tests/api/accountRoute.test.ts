import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/account/route";
import { auth } from "@/auth";
import { deleteAccount } from "@/lib/services/accountService";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/services/accountService", () => ({ deleteAccount: vi.fn() }));
vi.mock("@/lib/services/cloudinaryService", () => ({ deleteBoardImages: vi.fn() }));

const asUser = (role: "USER" | "ADMIN" = "USER") =>
  vi.mocked(auth).mockResolvedValue({ user: { id: "u1", role } } as never);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(deleteAccount).mockResolvedValue(["img1"]);
});

describe("DELETE /api/account", () => {
  it("로그인하지 않았으면 401이고 아무것도 지우지 않는다", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);

    expect((await DELETE()).status).toBe(401);
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("관리자는 직접 탈퇴할 수 없다", async () => {
    asUser("ADMIN");

    expect((await DELETE()).status).toBe(403);
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("본인 계정만 지우고, 글에 있던 사진도 지운다", async () => {
    asUser();

    const response = await DELETE();

    expect(response.status).toBe(200);
    expect(deleteAccount).toHaveBeenCalledWith("u1");
    expect(deleteBoardImages).toHaveBeenCalledWith(["img1"]);
  });

  it("응원팀 쿠키도 지운다", async () => {
    asUser();

    const response = await DELETE();

    expect(response.headers.get("set-cookie")).toMatch(/team=;/);
  });

  it("사진 삭제가 실패해도 탈퇴는 성공이다", async () => {
    asUser();
    vi.mocked(deleteBoardImages).mockRejectedValue(new Error("cloudinary"));

    expect((await DELETE()).status).toBe(200);
  });

  it("계정 삭제가 실패하면 500이고 사진은 지우지 않는다", async () => {
    asUser();
    vi.mocked(deleteAccount).mockRejectedValue(new Error("db"));

    expect((await DELETE()).status).toBe(500);
    expect(deleteBoardImages).not.toHaveBeenCalled();
  });
});
