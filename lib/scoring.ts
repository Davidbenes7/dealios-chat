interface ScoreInputs {
  impact: number;
  confidence: number;
  effort: number;
  strategicFit: number;
  speed: number;
}

export function calcSimpleScore(impact: number, confidence: number, effort: number): number {
  if (effort === 0) return 0;
  return Math.round((impact * confidence) / effort);
}

export function calcExtScore(inputs: ScoreInputs): number {
  const { impact, confidence, effort, strategicFit, speed } = inputs;
  const raw = impact * 0.35 + strategicFit * 0.25 + confidence * 0.15 + speed * 0.15 - effort * 0.1;
  const normalized = Math.round((raw / 10) * 100);
  return Math.max(0, Math.min(100, normalized));
}

export function scoreColor(score: number): string {
  if (score >= 70) return "text-green-400";
  if (score >= 40) return "text-amber-400";
  return "text-red-400";
}

export function scoreBg(score: number): string {
  if (score >= 70) return "bg-green-500/10 border-green-500/20";
  if (score >= 40) return "bg-amber-500/10 border-amber-500/20";
  return "bg-red-500/10 border-red-500/20";
}
