import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { summarizeInsight } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const { insightId } = await req.json();
  const insight = await prisma.scanInsight.findFirst({ where: { id: insightId, workspaceId: workspace.id } });
  if (!insight) return NextResponse.json({ error: "Insight nenalezen" }, { status: 404 });

  try {
    const result = await summarizeInsight(insight.title, insight.description || "", insight.category, workspace.anthropicApiKey || undefined);
    await prisma.scanInsight.update({ where: { id: insightId }, data: { aiSummary: result.summary, aiAction: result.action } });
    return NextResponse.json({ data: result });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "AI chyba";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
