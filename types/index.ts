import type {
  ScanInsight, WeightItem, Initiative, InitiativeStep,
  LinkedAsset, PolishTest, ExpandOpportunity, Workspace,
} from "@prisma/client";

export type { ScanInsight, WeightItem, Initiative, InitiativeStep, LinkedAsset, PolishTest, ExpandOpportunity, Workspace };

export type InitiativeWithRelations = Initiative & {
  steps: InitiativeStep[];
  linkedAssets: LinkedAsset[];
  weightItem?: WeightItem | null;
  polishTests?: PolishTest[];
};

export type WeightItemWithRelations = WeightItem & {
  scanInsight?: ScanInsight | null;
  initiatives?: Initiative[];
};

export type SwipeStage = "SCAN" | "WEIGHT" | "IMPLEMENT" | "POLISH" | "EXPAND";

export type MomentumData = {
  insightsThisWeek: number;
  itemsScoredThisWeek: number;
  stepsCompletedThisWeek: number;
  testsThisWeek: number;
  total: number;
};

export type DashboardData = {
  currentFocus: Initiative | null;
  nextBestAction: WeightItem | null;
  topOpportunities: ScanInsight[];
  recentInsights: ScanInsight[];
  blockers: Initiative[];
  swipeStage: SwipeStage;
  momentum: MomentumData;
};
