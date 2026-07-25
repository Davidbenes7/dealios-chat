import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  owner: z.string().optional().nullable(),
  status: z.enum(["WAITING","IN_PROGRESS","DONE","BLOCKED"]).optional(),
});

async function getInitiativeAndVerify(id: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { userId } });
  if (!workspace) return null;
  return prisma.initiative.findFirst({ where: { id, workspaceId: workspace.id } });
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const initiative = await getInitiativeAndVerify(params.id, session.user.id);
  if (!initiative) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  const full = await prisma.initiative.findUnique({
    where: { id: params.id },
    include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true, weightItem: { select: { subject: true, extScore: true } } },
  });
  return NextResponse.json({ data: full });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const initiative = await getInitiativeAndVerify(params.id, session.user.id);
  if (!initiative) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });

  const body = await req.json();

  if (body.action === "toggle_step") {
    await prisma.initiativeStep.update({ where: { id: body.stepId }, data: { completed: body.completed } });
    const updated = await prisma.initiative.findUnique({
      where: { id: params.id },
      include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true },
    });
    return NextResponse.json({ data: updated });
  }

  if (body.action === "add_step") {
    const stepsCount = await prisma.initiativeStep.count({ where: { initiativeId: params.id } });
    await prisma.initiativeStep.create({ data: { initiativeId: params.id, text: body.text, order: stepsCount } });
    const updated = await prisma.initiative.findUnique({
      where: { id: params.id },
      include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true },
    });
    return NextResponse.json({ data: updated });
  }

  if (body.action === "delete_step") {
    await prisma.initiativeStep.delete({ where: { id: body.stepId } });
    return NextResponse.json({ success: true });
  }

  if (body.action === "add_asset") {
    const asset = await prisma.linkedAsset.create({
      data: { initiativeId: params.id, label: body.label, url: body.url, assetType: body.assetType || "OTHER" },
    });
    return NextResponse.json({ data: asset });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const updated = await prisma.initiative.update({
    where: { id: params.id },
    data: {
      ...parsed.data,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : parsed.data.deadline === null ? null : undefined,
    },
    include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true, weightItem: { select: { subject: true, extScore: true } } },
  });
  return NextResponse.json({ data: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const initiative = await getInitiativeAndVerify(params.id, session.user.id);
  if (!initiative) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });
  await prisma.initiative.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
