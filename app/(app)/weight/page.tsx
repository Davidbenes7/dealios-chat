import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { WeightClient } from "./WeightClient";
export const metadata = { title: "Weight — SWIPE App" };
export default async function WeightPage() {
  const { workspace } = await requireWorkspace();
  const [items, scanInsights] = await Promise.all([
    prisma.weightItem.findMany({ where: { workspaceId: workspace.id }, include: { scanInsight: true }, orderBy: { extScore: "desc" } }),
    prisma.scanInsight.findMany({ where: { workspaceId: workspace.id }, select: { id: true, title: true, category: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return <WeightClient initialItems={items} scanInsights={scanInsights} />;
}
