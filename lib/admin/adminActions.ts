"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import { prisma } from "@/lib/prisma";
import {
  deletePostAndImages,
  deleteUserAndImages,
} from "@/lib/services/deletionService";

export async function deleteUserAction(userId: string) {
  await requireAdmin();
  await deleteUserAndImages(userId);
  revalidatePath("/admin/users");
}

export async function deletePostAction(postId: string) {
  await requireAdmin();
  await deletePostAndImages(postId);
  revalidatePath("/admin/posts");
}

export async function changeUserRoleAction(
  userId: string,
  role: "USER" | "ADMIN",
) {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/users");
}
