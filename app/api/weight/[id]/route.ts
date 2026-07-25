import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calcSimpleScore, calcExtScore } from "@/lib/scoring";
import { z } from "zod";

const updateSchema = z.object({
  subject: z.string().min(1).max(200).optional(),
  rationale: z.string().optional(),
  impact: z.number().min(1).max(10).optional(),
  confidence: z.number().min(1).max(10).optional(),
  effort: z.number().min(1).max(10).optional(),
  strategicFit: z.number().min(1).max(10).optional(),
  speed: z.number().min(1).max(10).optional(),
  decision: z.enum(["DO_NOW","LATER","IGNORE","UNDECIDED"]).optional(),
});

async function getItemAndVerify(id: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { userId } });
  if (!workspace) return null;
  return prisma.weightItem.findFirst({ where: { id, workspaceId: workspace.id } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const item = await getItemAndVerify(params.id, session.user.id);
  if (!item) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const impact = parsed.data.impact ?? item.impact;
  const confidence = parsed.data.confidence ?? item.confidence;
  const effort = parsed.data.effort ?? item.effort;
  const strategicFit = parsed.data.strategicFit ?? item.strategicFit;
  const speed = parsed.data.speed ?? item.speed;

  const score = calcSimpleScore(impact, confidence, effort);
  const extScore = calcExtScore({ impact, confidence, effort, strategicFit, speed });

  if (parsed.data.decision === "DO_NOW" && item.decision !== "DO_NOW") {
    const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
    const doNowCount = await prisma.weightItem.count({ where: { workspaceId: workspace!.id, decision: "DO_NOW" } });
    if (doNowCount >= 3) return NextResponse.json({ error: "Maximálně 3 položky mohou být 'Dělám teď'." }, { status: 400 });
  }

  const updated = await prisma.weightItem.update({ where: { id: params.id }, data: { ...parsed.data, score, extScore } });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const item = await getItemAndVerify(params.id, session.user.id);
  if (!item) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  await prisma.weightItem.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
