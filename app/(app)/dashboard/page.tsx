import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { LayoutDashboard, ScanSearch, Scale, Zap, Sparkles, TrendingUp, AlertCircle, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDate, cn } from "@/lib/utils";
import type { SwipeStage } from "@/types";

export const metadata = { title: "Dashboard — SWIPE App" };
export const dynamic = "force-dynamic";

const STAGE_CONFIG: Record<SwipeStage, { label: string; color: string; bg: string; description: string; href: string }> = {
  SCAN: { label: "Scan", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", description: "Analyzuješ trh a konkurenci", href: "/scan" },
  WEIGHT: { label: "Weight", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", description: "Prioritizuješ příležitosti", href: "/weight" },
  IMPLEMENT: { label: "Implement", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20", description: "Implementuješ iniciativy", href: "/implement" },
  POLISH: { label: "Polish", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", description: "Optimalizuješ výsledky", href: "/polish" },
  EXPAND: { label: "Expand", color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20", description: "Škáluješ co funguje", href: "/expand" },
};

function detectSwipeStage(counts: { inProgressCount: number; polishRunning: number; expandCount: number; weightCount: number }): SwipeStage {
  if (counts.polishRunning > 0) return "POLISH";
  if (counts.inProgressCount > 0) return "IMPLEMENT";
  if (counts.expandCount > 0) return "EXPAND";
  if (counts.weightCount > 0) return "WEIGHT";
  return "SCAN";
}

export default async function DashboardPage() {
  const { workspace, session } = await requireWorkspace();
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [currentFocus, nextBestAction, topOpportunities, recentInsights, blockers, insightsThisWeek, itemsScoredThisWeek, stepsCompletedThisWeek, testsThisWeek, inProgressCount, polishRunning, expandCount, weightCount] = await Promise.all([
    prisma.initiative.findFirst({ where: { workspaceId: workspace.id, status: "IN_PROGRESS" }, include: { steps: true }, orderBy: { updatedAt: "desc" } }),
    prisma.weightItem.findFirst({ where: { workspaceId: workspace.id, decision: "DO_NOW" }, orderBy: { extScore: "desc" } }),
    prisma.scanInsight.findMany({ where: { workspaceId: workspace.id, isOpportunity: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.scanInsight.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.initiative.findMany({ where: { workspaceId: workspace.id, status: "BLOCKED" }, take: 3 }),
    prisma.scanInsight.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.weightItem.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.initiativeStep.count({ where: { initiative: { workspaceId: workspace.id }, completed: true, createdAt: { gte: oneWeekAgo } } }),
    prisma.polishTest.count({ where: { workspaceId: workspace.id, createdAt: { gte: oneWeekAgo } } }),
    prisma.initiative.count({ where: { workspaceId: workspace.id, status: "IN_PROGRESS" } }),
    prisma.polishTest.count({ where: { workspaceId: workspace.id, status: "RUNNING" } }),
    prisma.expandOpportunity.count({ where: { workspaceId: workspace.id } }),
    prisma.weightItem.count({ where: { workspaceId: workspace.id } }),
  ]);

  const swipeStage = detectSwipeStage({ inProgressCount, polishRunning, expandCount, weightCount });
  const stageConfig = STAGE_CONFIG[swipeStage];
  const momentumTotal = insightsThisWeek + itemsScoredThisWeek + stepsCompletedThisWeek + testsThisWeek;

  const userName = session.user.name?.split(" ")[0] || "there";
  const focusProgress = currentFocus?.steps?.length
    ? Math.round((currentFocus.steps.filter((s: { completed: boolean }) => s.completed).length / currentFocus.steps.length) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Ahoj, {userName}</h1>
        <p className="text-muted-foreground mt-1 text-sm">Tvůj growth cockpit. Co je nejdůležitější dnes?</p>
      </div>

      {/* SWIPE Stage + Next Best Action */}
      <div className="grid grid-cols-2 gap-4">
        <div className={cn("p-5 rounded-xl border", stageConfig.bg)}>
          <div className="flex items-center gap-2 mb-2">
            <span className={cn("text-xs font-bold uppercase tracking-wider", stageConfig.color)}>Aktuální fáze</span>
          </div>
          <p className={cn("text-2xl font-bold", stageConfig.color)}>{stageConfig.label}</p>
          <p className="text-sm text-muted-foreground mt-1">{stageConfig.description}</p>
          <Link href={stageConfig.href} className={cn("inline-flex items-center gap-1 text-xs mt-3 font-medium", stageConfig.color)}>
            Přejít <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="p-5 rounded-xl border border-primary/20 bg-primary/5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Další nejlepší krok</span>
          </div>
          {nextBestAction ? (
            <>
              <p className="font-semibold text-sm">{nextBestAction.subject}</p>
              {nextBestAction.extScore && <p className="text-xs text-muted-foreground mt-1">Skóre: {nextBestAction.extScore}</p>}
              <Link href="/weight" className="inline-flex items-center gap-1 text-xs mt-3 font-medium text-primary">
                Zobrazit <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground">Žádná priorita není nastavena</p>
              <Link href="/weight" className="inline-flex items-center gap-1 text-xs mt-3 font-medium text-primary">
                Nastavit priority <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Current Focus */}
      {currentFocus && (
        <div className="p-5 rounded-xl border border-violet-500/20 bg-violet-500/5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">Aktuální focus</span>
          </div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="font-semibold">{currentFocus.title}</p>
              {currentFocus.steps && currentFocus.steps.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <Progress value={focusProgress} className="h-1.5" />
                  <p className="text-xs text-muted-foreground">
                    {currentFocus.steps.filter((s: { completed: boolean }) => s.completed).length}/{currentFocus.steps.length} kroků · {focusProgress}%
                  </p>
                </div>
              )}
            </div>
            <Link href="/implement" className="shrink-0 text-xs text-violet-400 hover:underline flex items-center gap-1">
              Detail <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Grid: Opportunities + Blockers */}
      <div className="grid grid-cols-2 gap-4">
        {/* Top Opportunities */}
        <div className="p-5 rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ScanSearch className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold">Top příležitosti</span>
            </div>
            <Link href="/scan" className="text-xs text-muted-foreground hover:text-foreground">Vše</Link>
          </div>
          {topOpportunities.length > 0 ? (
            <div className="space-y-2">
              {topOpportunities.map((opp) => (
                <div key={opp.id} className="p-2.5 rounded-lg bg-surface-elevated border border-border">
                  <p className="text-xs font-medium line-clamp-2">{opp.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{opp.category}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-muted-foreground">Žádné příležitosti označeny</p>
              <Link href="/scan" className="text-xs text-primary mt-1 block hover:underline">Přidat insight →</Link>
            </div>
          )}
        </div>

        {/* Blockers */}
        <div className="p-5 rounded-xl border border-border bg-surface">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm font-semibold">Blokátory</span>
          </div>
          {blockers.length > 0 ? (
            <div className="space-y-2">
              {blockers.map((b) => (
                <div key={b.id} className="p-2.5 rounded-lg bg-red-500/5 border border-red-500/20">
                  <p className="text-xs font-medium line-clamp-2">{b.title}</p>
                </div>
              ))}
              <Link href="/implement?status=BLOCKED" className="text-xs text-red-400 hover:underline block mt-1">Řešit blokátory →</Link>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-green-400 font-medium">Žádné blokátory</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Máš volnou cestu</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Insights + Momentum */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent Insights */}
        <div className="p-5 rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Poslední insighty</span>
            <Link href="/scan" className="text-xs text-muted-foreground hover:text-foreground">Vše</Link>
          </div>
          {recentInsights.length > 0 ? (
            <div className="space-y-2">
              {recentInsights.map((i) => (
                <div key={i.id} className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                  <p className="text-xs text-muted-foreground line-clamp-2">{i.title}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-muted-foreground">Žádné insighty zatím</p>
              <Link href="/scan" className="text-xs text-primary mt-1 block hover:underline">Přidat první →</Link>
            </div>
          )}
        </div>

        {/* Momentum */}
        <div className="p-5 rounded-xl border border-border bg-surface">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-pink-400" />
            <span className="text-sm font-semibold">Momentum (7 dní)</span>
          </div>
          <div className="text-3xl font-bold gradient-text mb-3">{momentumTotal}</div>
          <div className="space-y-1.5">
            {[
              { label: "Insightů", count: insightsThisWeek },
              { label: "Ohodnoceno", count: itemsScoredThisWeek },
              { label: "Kroků done", count: stepsCompletedThisWeek },
              { label: "Testů", count: testsThisWeek },
            ].map((m) => (
              <div key={m.label} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{m.label}</span>
                <span className="font-medium">{m.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
