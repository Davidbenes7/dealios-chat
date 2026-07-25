import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  modelSource: z.string().min(1).max(200),
  hypothesis: z.string().optional(),
  rationale: z.string().optional(),
  effort: z.number().min(1).max(10).default(5),
  priority: z.number().min(1).max(10).default(5),
  sopUrl: z.string().url().optional().or(z.literal("")),
  sopNotes: z.string().optional(),
});

async function getWorkspace(userId: string) {
  return prisma.workspace.findUnique({ where: { userId } });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ data: [] });
  const opportunities = await prisma.expandOpportunity.findMany({
    where: { workspaceId: workspace.id },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ data: opportunities });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });
  const opp = await prisma.expandOpportunity.create({
    data: { workspaceId: workspace.id, ...parsed.data, sopUrl: parsed.data.sopUrl || null },
  });
  return NextResponse.json({ data: opp }, { status: 201 });
}
