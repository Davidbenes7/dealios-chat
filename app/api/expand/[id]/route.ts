import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  modelSource: z.string().optional(),
  hypothesis: z.string().optional().nullable(),
  rationale: z.string().optional().nullable(),
  effort: z.number().min(1).max(10).optional(),
  priority: z.number().min(1).max(10).optional(),
  sopUrl: z.string().optional().nullable(),
  sopNotes: z.string().optional().nullable(),
  condHealthyEconomics: z.boolean().optional(),
  condOptimizationDone: z.boolean().optional(),
  condHasCapacity: z.boolean().optional(),
  condRemovedSelf: z.boolean().optional(),
});

async function getOppAndVerify(id: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { userId } });
  if (!workspace) return null;
  return prisma.expandOpportunity.findFirst({ where: { id, workspaceId: workspace.id } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const opp = await getOppAndVerify(params.id, session.user.id);
  if (!opp) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });
  const updated = await prisma.expandOpportunity.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const opp = await getOppAndVerify(params.id, session.user.id);
  if (!opp) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  await prisma.expandOpportunity.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
