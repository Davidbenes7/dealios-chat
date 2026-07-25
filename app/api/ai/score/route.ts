import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { suggestWeightScore } from "@/lib/ai";
import { calcSimpleScore, calcExtScore } from "@/lib/scoring";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const { weightItemId } = await req.json();
  const item = await prisma.weightItem.findFirst({ where: { id: weightItemId, workspaceId: workspace.id } });
  if (!item) return NextResponse.json({ error: "Item nenalezen" }, { status: 404 });

  try {
    const result = await suggestWeightScore(item.subject, item.rationale || "", workspace.anthropicApiKey || undefined);
    const { impact, confidence, effort, strategicFit, speed } = result;
    const score = calcSimpleScore(impact, confidence, effort);
    const extScore = calcExtScore({ impact, confidence, effort, strategicFit, speed });
    await prisma.weightItem.update({ where: { id: weightItemId }, data: { impact, confidence, effort, strategicFit, speed, score, extScore } });
    return NextResponse.json({ data: { ...result, score, extScore } });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "AI chyba";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
