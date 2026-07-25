import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { SwipeStage } from "@/types";

function detectSwipeStage(counts: { scanCount: number; weightCount: number; implementCount: number; polishCount: number; expandCount: number; inProgressCount: number; polishRunning: number }): SwipeStage {
  if (counts.polishRunning > 0) return "POLISH";
  if (counts.inProgressCount > 0) return "IMPLEMENT";
  if (counts.expandCount > 0) return "EXPAND";
  if (counts.weightCount > 0) return "WEIGHT";
  return "SCAN";
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const workspace = await prisma.workspace.findUnique({ where: { userId: session.user.id } });
  if (!workspace) {
    return NextResponse.json({ data: { currentFocus: null, nextBestAction: null, topOpportunities: [], recentInsights: [], blockers: [], swipeStage: "SCAN", momentum: { insightsThisWeek: 0, itemsScoredThisWeek: 0, stepsCompletedThisWeek: 0, testsThisWeek: 0, total: 0 } } });
  }

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [currentFocus, nextBestAction, topOpportunities, recentInsights, blockers, insightsThisWeek, itemsScoredThisWeek, stepsCompletedThisWeek, testsThisWeek, scanCount, weightCount, implementCount, polishCount, expandCount, inProgressCount, polishRunning] = await Promise.all([
    prisma.initiative.findFirst({ where: { workspaceId: workspace.id, status: "IN_PROGRESS" }, include: { steps: true }, orderBy: { updatedAt: "desc" } }),
    prisma.weightItem.findFirst({ where: { workspaceId: workspace.id, decision: "DO_NOW" }, orderBy: { extScore: "desc" } }),
    prisma.scanInsight.findMany({ where: { workspaceId: workspace.id, isOpportunity: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.scanInsight.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.initiative.findMany({ where: { workspaceId: workspace.id, status: "BLOCKED" }, take: 3 }),
    prisma.scanInsight.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.weightItem.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.initiativeStep.count({ where: { initiative: { workspaceId: workspace.id }, completed: true, createdAt: { gte: oneWeekAgo } } }),
    prisma.polishTest.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.scanInsight.count({ where: { workspaceId: workspace.id } }),
    prisma.weightItem.count({ where: { workspaceId: workspace.id } }),
    prisma.initiative.count({ where: { workspaceId: workspace.id } }),
    prisma.polishTest.count({ where: { workspaceId: workspace.id } }),
    prisma.expandOpportunity.count({ where: { workspaceId: workspace.id } }),
    prisma.initiative.count({ where: { workspaceId: workspace.id, status: "IN_PROGRESS" } }),
    prisma.polishTest.count({ where: { workspaceId: workspace.id, status: "RUNNING" } }),
  ]);

  const swipeStage = detectSwipeStage({ scanCount, weightCount, implementCount, polishCount, expandCount, inProgressCount, polishRunning });
  const momentum = { insightsThisWeek, itemsScoredThisWeek, stepsCompletedThisWeek, testsThisWeek, total: insightsThisWeek + itemsScoredThisWeek + stepsCompletedThisWeek + testsThisWeek };

  return NextResponse.json({ data: { currentFocus, nextBestAction, topOpportunities, recentInsights, blockers, swipeStage, momentum } });
}
