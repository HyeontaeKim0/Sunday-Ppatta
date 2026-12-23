import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as createPost } from "@/app/api/board/route";
import { POST as createComment } from "@/app/api/board/[id]/comments/route";
import {
  createBoardComment,
  createBoardPost,
  getBoardCommentParent,
  getBoardPostAuthorId,
} from "@/lib/services/boardService";
import { createCommentNotifications } from "@/lib/services/notificationService";

vi.mock("@/auth", () => ({
  auth: vi.fn(async () => ({ user: { id: "viewer-id", role: "USER", team: "samsung" } })),
}));
vi.mock("@/lib/services/boardService", () => ({
  getBoardPosts: vi.fn(),
  createBoardPost: vi.fn(),
  createBoardComment: vi.fn(),
  getBoardCommentParent: vi.fn(),
  getBoardPostAuthorId: vi.fn(),
}));
vi.mock("@/lib/services/notificationService", () => ({
  createCommentNotifications: vi.fn(),
}));

function request(body: unknown) {
  return new Request("http://localhost/api", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function postComment(body: unknown) {
  return createComment(request(body), {
    params: Promise.resolve({ id: "post1" }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getBoardPostAuthorId).mockResolvedValue("post-author-id");
  vi.mocked(createBoardComment).mockResolvedValue({
    id: "c1",
    content: "내용",
    createdAt: new Date(),
    parentId: null,
    depth: 0,
    commentLikeCount: 0,
    postId: "post1",
    authorId: "viewer-id",
    authorTeam: "samsung",
    author: { id: "viewer-id", role: "USER" },
    deletedAt: null,
    editedAt: null,
    replies: [],
  });
});

describe("POST /api/board", () => {
  it("응답에는 id만 담고 작성자 식별 값은 내려주지 않는다", async () => {
    vi.mocked(createBoardPost).mockResolvedValue({
      id: "post1",
      authorId: "viewer-id",
    } as Awaited<ReturnType<typeof createBoardPost>>);

    const res = await createPost(
      request({ category: "free", title: "제목", content: "내용" }),
    );

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ id: "post1" });
  });
});

describe("POST /api/board/[id]/comments", () => {
  async function expectRejected(body: unknown, status: number) {
    const res = await postComment(body);

    expect(res.status).toBe(status);
    expect(createBoardComment).not.toHaveBeenCalled();
    expect(createCommentNotifications).not.toHaveBeenCalled();
  }

  it("없는 글이면 404", async () => {
    vi.mocked(getBoardPostAuthorId).mockResolvedValue(null);
    await expectRejected({ content: "내용" }, 404);
  });

  it("없는 부모 댓글이면 404", async () => {
    vi.mocked(getBoardCommentParent).mockResolvedValue(null);
    await expectRejected({ content: "내용", parentId: "none" }, 404);
  });

  it("다른 글의 댓글을 부모로 지정하면 404", async () => {
    vi.mocked(getBoardCommentParent).mockResolvedValue({
      postId: "other-post",
      depth: 0,
      deletedAt: null,
    });
    await expectRejected({ content: "내용", parentId: "c0" }, 404);
  });

  it("삭제된 댓글에는 답글을 달 수 없다", async () => {
    vi.mocked(getBoardCommentParent).mockResolvedValue({
      postId: "post1",
      depth: 0,
      deletedAt: new Date(),
    });
    await expectRejected({ content: "내용", parentId: "c0" }, 404);
  });

  it("최대 깊이의 댓글에는 답글을 달 수 없다", async () => {
    vi.mocked(getBoardCommentParent).mockResolvedValue({
      postId: "post1",
      depth: 2,
      deletedAt: null,
    });
    await expectRejected({ content: "내용", parentId: "c0" }, 400);
  });

  it.each([
    ["깨진 JSON", "{"],
    ["null 본문", null],
    ["문자열이 아닌 content", { content: 1 }],
    ["공백만 있는 content", { content: "  " }],
    ["501자 content", { content: "a".repeat(501) }],
    ["문자열이 아닌 parentId", { content: "내용", parentId: 1 }],
    ["빈 parentId", { content: "내용", parentId: "" }],
  ])("%s → 400", async (_name, body) => {
    await expectRejected(body, 400);
  });

  it("정상 답글은 부모보다 한 단계 깊게 저장하고 작성자 id를 내려주지 않는다", async () => {
    vi.mocked(getBoardCommentParent).mockResolvedValue({
      postId: "post1",
      depth: 1,
      deletedAt: null,
    });

    const res = await postComment({ content: " 내용 ", parentId: "c0" });

    expect(res.status).toBe(201);
    expect(createBoardComment).toHaveBeenCalledWith({
      postId: "post1",
      authorId: "viewer-id",
      authorTeam: "samsung",
      content: "내용",
      parentId: "c0",
      depth: 2,
    });
    expect(JSON.stringify(await res.json())).not.toContain("viewer-id");
  });
});
