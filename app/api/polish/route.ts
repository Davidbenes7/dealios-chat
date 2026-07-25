import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  subject: z.string().min(1).max(200),
  hypothesis: z.string().optional(),
  priority: z.number().min(1).max(10).default(5),
  expectedResult: z.string().optional(),
  initiativeId: z.string().optional(),
  metricsBefore: z.string().optional(),
});

async function getWorkspace(userId: string) {
  return prisma.workspace.findUnique({ where: { userId } });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ data: [] });
  const tests = await prisma.polishTest.findMany({
    where: { workspaceId: workspace.id },
    include: { initiative: { select: { title: true } } },
    orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ data: tests });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });
  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });
  const test = await prisma.polishTest.create({
    data: { workspaceId: workspace.id, ...parsed.data },
    include: { initiative: { select: { title: true } } },
  });
  return NextResponse.json({ data: test }, { status: 201 });
}
