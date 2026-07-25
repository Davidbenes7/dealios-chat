import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  subject: z.string().optional(),
  hypothesis: z.string().optional().nullable(),
  priority: z.number().min(1).max(10).optional(),
  expectedResult: z.string().optional().nullable(),
  actualResult: z.string().optional().nullable(),
  lessonLearned: z.string().optional().nullable(),
  metricsBefore: z.string().optional().nullable(),
  metricsAfter: z.string().optional().nullable(),
  status: z.enum(["RUNNING","CONCLUDED"]).optional(),
});

async function getTestAndVerify(id: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { userId } });
  if (!workspace) return null;
  return prisma.polishTest.findFirst({ where: { id, workspaceId: workspace.id } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const test = await getTestAndVerify(params.id, session.user.id);
  if (!test) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });
  const updated = await prisma.polishTest.update({
    where: { id: params.id },
    data: parsed.data,
    include: { initiative: { select: { title: true } } },
  });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const test = await getTestAndVerify(params.id, session.user.id);
  if (!test) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  await prisma.polishTest.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
