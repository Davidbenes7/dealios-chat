import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { PolishClient } from "./PolishClient";
export const metadata = { title: "Polish — SWIPE App" };
export default async function PolishPage() {
  const { workspace } = await requireWorkspace();
  const [tests, initiatives] = await Promise.all([
    prisma.polishTest.findMany({ where: { workspaceId: workspace.id }, include: { initiative: { select: { title: true } } }, orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }] }),
    prisma.initiative.findMany({ where: { workspaceId: workspace.id }, select: { id: true, title: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return <PolishClient initialTests={tests} initiatives={initiatives} />;
}
