import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  businessName: z.string().max(100).nullable().optional(),
  swipescaleBaseUrl: z.string().url().nullable().optional().or(z.literal("")).or(z.null()),
  anthropicApiKey: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const updateData: Record<string, unknown> = {};
  if (parsed.data.businessName !== undefined) updateData.businessName = parsed.data.businessName;
  if (parsed.data.swipescaleBaseUrl !== undefined) updateData.swipescaleBaseUrl = parsed.data.swipescaleBaseUrl || null;
  if (parsed.data.anthropicApiKey) updateData.anthropicApiKey = parsed.data.anthropicApiKey;

  const updated = await prisma.workspace.update({ where: { id: workspace.id }, data: updateData });
  return NextResponse.json({ data: { id: updated.id, businessName: updated.businessName, swipescaleBaseUrl: updated.swipescaleBaseUrl, hasApiKey: !!updated.anthropicApiKey } });
}
