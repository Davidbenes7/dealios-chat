import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { ExpandClient } from "./ExpandClient";
export const metadata = { title: "Expand — SWIPE App" };
export default async function ExpandPage() {
  const { workspace } = await requireWorkspace();
  const opportunities = await prisma.expandOpportunity.findMany({ where: { workspaceId: workspace.id }, orderBy: [{ priority: "desc" }, { createdAt: "desc" }] });
  return <ExpandClient initialOpportunities={opportunities} />;
}
