import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session;
}

export async function requireWorkspace() {
  const session = await requireAuth();
  let workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) {
    workspace = await prisma.workspace.create({ data: { userId: session.user.id } });
  }
  return { session, workspace };
}
