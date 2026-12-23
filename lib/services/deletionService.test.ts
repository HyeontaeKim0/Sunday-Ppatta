import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { deleteAccount } from "@/lib/services/accountService";
import { deleteBoardImages } from "@/lib/services/cloudinaryService";
import {
  deletePostAndImages,
  deleteUserAndImages,
} from "@/lib/services/deletionService";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    boardPost: { findUnique: vi.fn(), delete: vi.fn() },
  },
}));
vi.mock("@/lib/services/accountService", () => ({ deleteAccount: vi.fn() }));
vi.mock("@/lib/services/cloudinaryService", () => ({
  deleteBoardImages: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("deletePostAndImages", () => {
  it("글을 지운 뒤 그 글의 사진을 저장소에서 지운다", async () => {
    vi.mocked(prisma.boardPost.findUnique).mockResolvedValue({
      images: ["a", "b"],
    } as never);

    expect(await deletePostAndImages("p1")).toBe(true);

    expect(prisma.boardPost.delete).toHaveBeenCalledWith({
      where: { id: "p1" },
    });
    expect(deleteBoardImages).toHaveBeenCalledWith(["a", "b"]);
  });

  it("없는 글이면 아무것도 지우지 않고 false를 돌려준다", async () => {
    vi.mocked(prisma.boardPost.findUnique).mockResolvedValue(null);

    expect(await deletePostAndImages("nope")).toBe(false);

    expect(prisma.boardPost.delete).not.toHaveBeenCalled();
    expect(deleteBoardImages).not.toHaveBeenCalled();
  });

  it("사진 삭제가 실패해도 글 삭제는 성공으로 둔다", async () => {
    vi.mocked(prisma.boardPost.findUnique).mockResolvedValue({
      images: ["a"],
    } as never);
    vi.mocked(deleteBoardImages).mockRejectedValue(new Error("cloudinary"));

    await expect(deletePostAndImages("p1")).resolves.toBe(true);
    expect(console.error).toHaveBeenCalled();
  });
});

describe("deleteUserAndImages", () => {
  it("탈퇴와 같은 경로로 지우고 그 유저 글의 사진도 지운다", async () => {
    vi.mocked(deleteAccount).mockResolvedValue(["x", "y"]);

    await deleteUserAndImages("u1");

    expect(deleteAccount).toHaveBeenCalledWith("u1");
    expect(deleteBoardImages).toHaveBeenCalledWith(["x", "y"]);
  });
});
