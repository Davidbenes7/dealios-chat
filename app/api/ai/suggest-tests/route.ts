import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { suggestPolishTests } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const { initiativeId } = await req.json();
  const initiative = await prisma.initiative.findFirst({ where: { id: initiativeId, workspaceId: workspace.id } });
  if (!initiative) return NextResponse.json({ error: "Iniciativa nenalezena" }, { status: 404 });

  try {
    const tests = await suggestPolishTests(initiative.title, initiative.description || "", workspace.anthropicApiKey || undefined);
    const created = await Promise.all(
      tests.map((t) => prisma.polishTest.create({
        data: { workspaceId: workspace.id, initiativeId: initiative.id, subject: t.subject, hypothesis: t.hypothesis },
        include: { initiative: { select: { title: true } } },
      }))
    );
    return NextResponse.json({ data: created });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "AI chyba";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
