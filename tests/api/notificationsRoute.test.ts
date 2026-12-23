import { beforeEach, describe, expect, it, vi } from "vitest";
import { PATCH } from "@/app/api/notifications/route";
import { auth } from "@/auth";
import {
  getUnreadNotificationCount,
  markNotificationsAsRead,
} from "@/lib/services/notificationService";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/services/notificationService", () => ({
  getNotificationsForUser: vi.fn(),
  getUnreadNotificationCount: vi.fn(),
  markNotificationsAsRead: vi.fn(),
}));

const patch = (body: unknown) =>
  PATCH(
    new Request("http://localhost/api/notifications", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(auth).mockResolvedValue({ user: { id: "u1" } } as never);
  vi.mocked(markNotificationsAsRead).mockResolvedValue({ updated: 1 });
  vi.mocked(getUnreadNotificationCount).mockResolvedValue(0);
});

describe("PATCH /api/notifications", () => {
  it("ids가 배열이 아니면 400", async () => {
    const res = await patch({ ids: "a" });
    expect(res.status).toBe(400);
    expect(markNotificationsAsRead).not.toHaveBeenCalled();
  });

  it("ids에 문자열이 아닌 값이 섞이면 400", async () => {
    const res = await patch({ ids: ["a", 1] });
    expect(res.status).toBe(400);
  });

  it("문자열 배열이면 읽음 처리", async () => {
    const res = await patch({ ids: ["a", "b"] });
    expect(res.status).toBe(200);
    expect(markNotificationsAsRead).toHaveBeenCalledWith("u1", {
      ids: ["a", "b"],
      markAll: false,
    });
  });

  it("markAll은 true일 때만 전체 읽음", async () => {
    await patch({ markAll: "yes" });
    expect(markNotificationsAsRead).toHaveBeenCalledWith("u1", {
      ids: undefined,
      markAll: false,
    });
  });
});
