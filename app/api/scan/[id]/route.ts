import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal("")).nullable(),
  sourceType: z.string().optional(),
  category: z.string().optional(),
  competitorName: z.string().optional().nullable(),
  competitorRank: z.number().min(1).max(5).optional().nullable(),
  isOpportunity: z.boolean().optional(),
  isPattern: z.boolean().optional(),
  isWarning: z.boolean().optional(),
  aiSummary: z.string().optional().nullable(),
  aiAction: z.string().optional().nullable(),
});

async function getInsightAndVerify(id: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { userId } });
  if (!workspace) return null;
  return prisma.scanInsight.findFirst({ where: { id, workspaceId: workspace.id } });
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const insight = await getInsightAndVerify(params.id, session.user.id);
  if (!insight) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  return NextResponse.json({ data: insight });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const insight = await getInsightAndVerify(params.id, session.user.id);
  if (!insight) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const updated = await prisma.scanInsight.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const insight = await getInsightAndVerify(params.id, session.user.id);
  if (!insight) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  await prisma.scanInsight.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
