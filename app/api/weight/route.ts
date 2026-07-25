import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calcSimpleScore, calcExtScore } from "@/lib/scoring";
import { z } from "zod";

const createSchema = z.object({
  subject: z.string().min(1).max(200),
  rationale: z.string().optional(),
  impact: z.number().min(1).max(10),
  confidence: z.number().min(1).max(10),
  effort: z.number().min(1).max(10),
  strategicFit: z.number().min(1).max(10),
  speed: z.number().min(1).max(10),
  decision: z.enum(["DO_NOW","LATER","IGNORE","UNDECIDED"]).optional(),
  scanInsightId: z.string().optional(),
});

async function getWorkspace(userId: string) {
  return prisma.workspace.findUnique({ where: { userId } });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ data: [] });

  const { searchParams } = new URL(req.url);
  const decision = searchParams.get("decision");

  const items = await prisma.weightItem.findMany({
    where: { workspaceId: workspace.id, ...(decision && decision !== "ALL" ? { decision: decision as never } : {}) },
    include: { scanInsight: true, initiatives: { select: { id: true, status: true } } },
    orderBy: { extScore: "desc" },
  });
  return NextResponse.json({ data: items });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const { impact, confidence, effort, strategicFit, speed } = parsed.data;
  const score = calcSimpleScore(impact, confidence, effort);
  const extScore = calcExtScore({ impact, confidence, effort, strategicFit, speed });

  if (parsed.data.decision === "DO_NOW") {
    const doNowCount = await prisma.weightItem.count({ where: { workspaceId: workspace.id, decision: "DO_NOW" } });
    if (doNowCount >= 3) return NextResponse.json({ error: "Maximálně 3 položky mohou být 'Dělám teď'. Ukonči nebo odlož jednu." }, { status: 400 });
  }

  const item = await prisma.weightItem.create({ data: { workspaceId: workspace.id, ...parsed.data, score, extScore } });
  return NextResponse.json({ data: item }, { status: 201 });
}
