"use client";
import { useState } from "react";
import { Scale, Plus, Sparkles, ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { scoreColor, scoreBg } from "@/lib/scoring";
import { cn } from "@/lib/utils";

interface WeightItem { id: string; subject: string; rationale: string | null; impact: number; confidence: number; effort: number; strategicFit: number; speed: number; score: number | null; extScore: number | null; decision: string; scanInsight: { title: string; category: string } | null; createdAt: Date; }
interface ScanOption { id: string; title: string; category: string; }

const DECISIONS = [
  { value: "DO_NOW", label: "Dělám teď", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
  { value: "LATER", label: "Později", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { value: "IGNORE", label: "Ignoruju", color: "text-muted-foreground", bg: "bg-surface-elevated border-border" },
  { value: "UNDECIDED", label: "Nerozhodnuto", color: "text-muted-foreground", bg: "bg-surface-elevated border-border" },
];

const SCORE_LABELS = [
  { key: "impact", label: "Dopad", desc: "Jaký byznys dopad?" },
  { key: "confidence", label: "Jistota", desc: "Jak jistý výsledek?" },
  { key: "effort", label: "Náročnost", desc: "Jak těžké? (10=velmi)" },
  { key: "strategicFit", label: "Strategická shoda", desc: "Sedí to na strategii?" },
  { key: "speed", label: "Rychlost", desc: "Jak rychle implementovat?" },
];

function ScoreSlider({ label, desc, value, onChange }: { label: string; desc: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between"><Label className="text-xs">{label}</Label><span className="text-xs font-mono font-bold">{value}</span></div>
      <input type="range" min="1" max="10" value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="w-full h-1.5 rounded-full appearance-none bg-surface-elevated accent-violet-500 cursor-pointer" />
      <p className="text-[10px] text-muted-foreground">{desc}</p>
    </div>
  );
}

export function WeightClient({ initialItems, scanInsights }: { initialItems: WeightItem[]; scanInsights: ScanOption[] }) {
  const [items, setItems] = useState(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WeightItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [filterDecision, setFilterDecision] = useState("ALL");
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: "", rationale: "", impact: 5, confidence: 5, effort: 5, strategicFit: 5, speed: 5, decision: "UNDECIDED", scanInsightId: "" });

  const filtered = filterDecision === "ALL" ? items : items.filter((i) => i.decision === filterDecision);
  const doNowCount = items.filter((i) => i.decision === "DO_NOW").length;
  const displayScore = (item: WeightItem) => item.extScore ?? item.score ?? 0;
  const resetForm = () => { setForm({ subject: "", rationale: "", impact: 5, confidence: 5, effort: 5, strategicFit: 5, speed: 5, decision: "UNDECIDED", scanInsightId: "" }); setError(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsLoading(true); setError(null);
    try {
      const res = await fetch("/api/weight", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, scanInsightId: form.scanInsightId || undefined }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setItems([data.data, ...items]); setShowForm(false); resetForm();
    } finally { setIsLoading(false); }
  };

  const handleDecisionChange = async (item: WeightItem, decision: string) => {
    setError(null);
    const res = await fetch(`/api/weight/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ decision }) });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setItems(items.map((i) => (i.id === item.id ? { ...i, decision } : i)));
    if (selectedItem?.id === item.id) setSelectedItem({ ...selectedItem, decision });
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/weight/${id}`, { method: "DELETE" });
    setItems(items.filter((i) => i.id !== id)); setSelectedItem(null);
  };

  const handleAiScore = async (item: WeightItem) => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/score", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ weightItemId: item.id }) });
      const data = await res.json();
      if (res.ok && data.data) {
        const { impact, confidence, effort, strategicFit, speed, score, extScore } = data.data;
        const updated = { ...item, impact, confidence, effort, strategicFit, speed, score, extScore };
        setItems(items.map((i) => (i.id === item.id ? updated : i)));
        setSelectedItem(updated);
      }
    } finally { setAiLoading(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1"><Scale className="w-5 h-5 text-amber-400" /><h1 className="text-xl font-semibold">Weight</h1><Badge variant="weight">W</Badge></div>
          <p className="text-sm text-muted-foreground">Vyhodnoť co má smysl. Max 3 priority — vyber jen to s největší pákou.</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat položku</Button>
      </div>

      <div className="flex items-center gap-3">
        <div className={cn("px-3 py-1.5 rounded-lg border text-xs font-medium", doNowCount >= 3 ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-surface border-border text-muted-foreground")}>
          Dělám teď: {doNowCount}/3{doNowCount >= 3 && " — limit dosažen"}
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</div>}

      <div className="flex gap-1.5 flex-wrap">
        {[{ value: "ALL", label: "Vše" }, ...DECISIONS].map((d) => (
          <button key={d.value} onClick={() => setFilterDecision(d.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${filterDecision === d.value ? "bg-primary/15 text-primary border-primary/20" : "text-muted-foreground border-border hover:bg-surface-elevated"}`}>
            {d.label}{d.value !== "ALL" && <span className="ml-1.5 opacity-60">{items.filter((i) => i.decision === d.value).length}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4"><Scale className="w-7 h-7 text-amber-400" /></div>
          <h3 className="font-medium mb-2">Žádné položky k ohodnocení</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Filtruj přes vlastní realitu — sedí to na tvůj trh, cílovku, zdroje?</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat první položku</Button>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((item) => {
          const score = displayScore(item);
          const decision = DECISIONS.find((d) => d.value === item.decision);
          return (
            <button key={item.id} onClick={() => setSelectedItem(item)} className="w-full text-left p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated transition-all duration-150">
              <div className="flex items-center gap-4">
                <div className={cn("shrink-0 w-12 h-12 rounded-lg border flex items-center justify-center", scoreBg(score))}>
                  <span className={cn("text-lg font-bold font-mono", scoreColor(score))}>{score}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{item.subject}</p>
                  {item.scanInsight && <p className="text-xs text-muted-foreground mt-0.5">ze Scan: {item.scanInsight.title}</p>}
                </div>
                {decision && <span className={cn("shrink-0 px-2 py-0.5 rounded-md text-xs font-medium border", decision.bg, decision.color)}>{decision.label}</span>}
              </div>
              <div className="mt-3 flex gap-3 text-[10px] text-muted-foreground">
                <span>Dopad: <b className="text-foreground">{item.impact}</b></span>
                <span>Jistota: <b className="text-foreground">{item.confidence}</b></span>
                <span>Náročnost: <b className="text-foreground">{item.effort}</b></span>
                <span>Shoda: <b className="text-foreground">{item.strategicFit}</b></span>
                <span>Rychlost: <b className="text-foreground">{item.speed}</b></span>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog open={showForm} onOpenChange={(open) => { setShowForm(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Přidat položku k ohodnocení</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5"><Label>Co hodnotíš? *</Label><Input placeholder="Např. Spustit VSL na cold traffic" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            {scanInsights.length > 0 && (
              <div className="space-y-1.5">
                <Label>Navázat na Scan insight</Label>
                <Select value={form.scanInsightId} onValueChange={(v) => setForm({ ...form, scanInsightId: v })}>
                  <SelectTrigger><SelectValue placeholder="Vybrat..." /></SelectTrigger>
                  <SelectContent><SelectItem value="">Bez napojení</SelectItem>{scanInsights.map((s) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5"><Label>Proč a zda dává smysl?</Label><Textarea placeholder="Sedí to na můj trh, cílovku, zdroje?" value={form.rationale} onChange={(e) => setForm({ ...form, rationale: e.target.value })} rows={2} /></div>
            <div className="space-y-4 p-4 rounded-lg bg-surface-elevated border border-border">
              <p className="text-xs font-medium text-muted-foreground">Ohodnoť 1–10</p>
              {SCORE_LABELS.map((s) => <ScoreSlider key={s.key} label={s.label} desc={s.desc} value={form[s.key as keyof typeof form] as number} onChange={(v) => setForm({ ...form, [s.key]: v })} />)}
            </div>
            <div className="space-y-1.5">
              <Label>Rozhodnutí</Label>
              <Select value={form.decision} onValueChange={(v) => setForm({ ...form, decision: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{DECISIONS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); resetForm(); }}>Zrušit</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Ukládám..." : "Uložit"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        {selectedItem && (
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="pr-6">{selectedItem.subject}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className={cn("p-4 rounded-xl border flex items-center gap-4", scoreBg(displayScore(selectedItem)))}>
                <div className="text-center">
                  <div className={cn("text-3xl font-bold font-mono", scoreColor(displayScore(selectedItem)))}>{displayScore(selectedItem)}</div>
                  <div className="text-[10px] text-muted-foreground">skóre</div>
                </div>
                <div className="flex-1 grid grid-cols-5 gap-2 text-center">
                  {[{ label: "Dopad", val: selectedItem.impact }, { label: "Jistota", val: selectedItem.confidence }, { label: "Náročnost", val: selectedItem.effort }, { label: "Shoda", val: selectedItem.strategicFit }, { label: "Rychlost", val: selectedItem.speed }].map((s) => (
                    <div key={s.label}><div className="text-sm font-bold">{s.val}</div><div className="text-[9px] text-muted-foreground">{s.label}</div></div>
                  ))}
                </div>
              </div>
              {selectedItem.rationale && <p className="text-sm text-muted-foreground">{selectedItem.rationale}</p>}
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground font-medium">Změnit rozhodnutí:</p>
                <div className="flex gap-1.5 flex-wrap">
                  {DECISIONS.map((d) => (
                    <button key={d.value} onClick={() => handleDecisionChange(selectedItem, d.value)}
                      className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all", selectedItem.decision === d.value ? `${d.bg} ${d.color}` : "border-border text-muted-foreground hover:bg-surface-elevated")}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleAiScore(selectedItem)} disabled={aiLoading} className="flex-1">
                  <Sparkles className="w-4 h-4" />{aiLoading ? "AI pracuje..." : "AI scoring"}
                </Button>
                {selectedItem.decision === "DO_NOW" && (
                  <Button variant="default" size="sm" onClick={() => window.location.href = `/implement`} className="flex-1">
                    <ArrowRight className="w-4 h-4" />Vytvořit iniciativu
                  </Button>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedItem.id)} className="text-destructive hover:text-destructive mr-auto"><Trash2 className="w-4 h-4" />Smazat</Button>
              <Button variant="ghost" onClick={() => setSelectedItem(null)}>Zavřít</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
