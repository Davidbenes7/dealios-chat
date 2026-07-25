import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal("")),
  sourceType: z.enum(["COMPETITOR_RESEARCH","CLIENT_CALL","AI_RESEARCH","AD_LIBRARY","SOCIAL_MEDIA","INDUSTRY_REPORT","OTHER"]),
  category: z.enum(["OFFER","FUNNEL","MESSAGING","SALES_PAGE","ADS","VSL","WEBINAR","DELIVERY","OTHER"]),
  competitorName: z.string().optional(),
  competitorRank: z.number().min(1).max(5).optional(),
  isOpportunity: z.boolean().optional(),
  isPattern: z.boolean().optional(),
  isWarning: z.boolean().optional(),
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
  const category = searchParams.get("category");
  const opportunity = searchParams.get("opportunity");

  const insights = await prisma.scanInsight.findMany({
    where: {
      workspaceId: workspace.id,
      ...(category && category !== "ALL" ? { category: category as never } : {}),
      ...(opportunity === "true" ? { isOpportunity: true } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: insights });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace nenalezen" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Neplatná data" }, { status: 400 });

  const insight = await prisma.scanInsight.create({
    data: { workspaceId: workspace.id, ...parsed.data, sourceUrl: parsed.data.sourceUrl || null },
  });
  return NextResponse.json({ data: insight }, { status: 201 });
}
