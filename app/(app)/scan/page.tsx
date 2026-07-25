import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { ScanClient } from "./ScanClient";
export const metadata = { title: "Scan — SWIPE App" };
export default async function ScanPage() {
  const { workspace } = await requireWorkspace();
  const insights = await prisma.scanInsight.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" } });
  return <ScanClient initialInsights={insights} />;
}
