import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  deadline: z.string().optional(),
  owner: z.string().optional(),
  weightItemId: z.string().optional(),
  steps: z.array(z.string()).optional(),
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
  const status = searchParams.get("status");

  const initiatives = await prisma.initiative.findMany({
    where: { workspaceId: workspace.id, ...(status && status !== "ALL" ? { status: status as never } : {}) },
    include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true, weightItem: { select: { subject: true, extScore: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ data: initiatives });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const { steps, ...data } = parsed.data;
  const initiative = await prisma.initiative.create({
    data: {
      workspaceId: workspace.id,
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : null,
      steps: steps?.length ? { create: steps.map((text, i) => ({ text, order: i })) } : undefined,
    },
    include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true, weightItem: { select: { subject: true, extScore: true } } },
  });
  return NextResponse.json({ data: initiative }, { status: 201 });
}
