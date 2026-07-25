import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { ImplementClient } from "./ImplementClient";
export const metadata = { title: "Implement — SWIPE App" };
export default async function ImplementPage() {
  const { workspace } = await requireWorkspace();
  const [initiatives, weightItems] = await Promise.all([
    prisma.initiative.findMany({ where: { workspaceId: workspace.id }, include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true, weightItem: { select: { subject: true, extScore: true } } }, orderBy: [{ createdAt: "desc" }] }),
    prisma.weightItem.findMany({ where: { workspaceId: workspace.id, decision: "DO_NOW" }, select: { id: true, subject: true, extScore: true } }),
  ]);
  return <ImplementClient initialInitiatives={initiatives} weightItems={weightItems} />;
}
