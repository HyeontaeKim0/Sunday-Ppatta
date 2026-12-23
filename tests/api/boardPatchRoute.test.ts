import { beforeEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/auth";
import { DELETE, PATCH } from "@/app/api/board/[id]/route";
import { getBoardPostById, updateBoardPost } from "@/lib/services/boardService";
import { deletePostAndImages } from "@/lib/services/deletionService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/services/boardService", () => ({
  getBoardPostById: vi.fn(),
  updateBoardPost: vi.fn(),
}));
vi.mock("@/lib/services/deletionService", () => ({
  deletePostAndImages: vi.fn(),
}));
vi.mock("@/lib/utils/boardPresenter", () => ({
  presentBoardPost: vi.fn(() => ({ id: "post1" })),
}));

function asUser(role: "USER" | "ADMIN") {
  vi.mocked(auth).mockResolvedValue({
    user: { id: "me", role },
  } as unknown as Awaited<ReturnType<typeof auth>>);
}

function patch(category: string) {
  return PATCH(
    new Request("http://localhost/api/board/post1", {
      method: "PATCH",
      body: JSON.stringify({ category, title: "제목", content: "내용" }),
    }),
    { params: Promise.resolve({ id: "post1" }) },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getBoardPostById).mockResolvedValue({
    id: "post1",
    author: { id: "me" },
  } as Awaited<ReturnType<typeof getBoardPostById>>);
  vi.mocked(updateBoardPost).mockResolvedValue(
    {} as Awaited<ReturnType<typeof updateBoardPost>>,
  );
});

describe("PATCH /api/board/[id]", () => {
  it("관리자는 자기 공지를 수정할 수 있다", async () => {
    asUser("ADMIN");
    const res = await patch("notice");
    expect(res.status).toBe(200);
    expect(updateBoardPost).toHaveBeenCalledOnce();
  });

  it("일반 사용자는 글을 공지로 바꿀 수 없다", async () => {
    asUser("USER");
    const res = await patch("notice");
    expect(res.status).toBe(400);
    expect(updateBoardPost).not.toHaveBeenCalled();
  });

  it("일반 사용자는 자기 글을 수정할 수 있다", async () => {
    asUser("USER");
    const res = await patch("free");
    expect(res.status).toBe(200);
    expect(updateBoardPost).toHaveBeenCalledOnce();
  });
});

describe("DELETE /api/board/[id]", () => {
  const remove = () =>
    DELETE(
      new Request("http://localhost/api/board/post1", { method: "DELETE" }),
      {
        params: Promise.resolve({ id: "post1" }),
      },
    );

  it("작성자는 글을 지우고 사진도 함께 지운다", async () => {
    asUser("USER");
    const res = await remove();
    expect(res.status).toBe(200);
    expect(deletePostAndImages).toHaveBeenCalledWith("post1");
  });

  it("다른 사람의 글은 지울 수 없다", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "someone-else", role: "USER" },
    } as unknown as Awaited<ReturnType<typeof auth>>);
    const res = await remove();
    expect(res.status).toBe(403);
    expect(deletePostAndImages).not.toHaveBeenCalled();
  });
});
