import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { draftInitiative } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const { weightItemId } = await req.json();
  const item = await prisma.weightItem.findFirst({ where: { id: weightItemId, workspaceId: workspace.id } });
  if (!item) return NextResponse.json({ error: "Item nenalezen" }, { status: 404 });

  try {
    const result = await draftInitiative(item.subject, item.rationale || "", workspace.anthropicApiKey || undefined);
    const initiative = await prisma.initiative.create({
      data: {
        workspaceId: workspace.id,
        weightItemId: item.id,
        title: result.title,
        description: result.description,
        steps: result.steps.length ? { create: result.steps.map((text, i) => ({ text, order: i })) } : undefined,
      },
      include: { steps: { orderBy: { order: "asc" } }, linkedAssets: true },
    });
    return NextResponse.json({ data: initiative });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "AI chyba";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
