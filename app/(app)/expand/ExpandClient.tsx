"use client";
import { useState } from "react";
import { TrendingUp, Plus, CheckCircle2, Circle, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ExpandOpportunity { id: string; modelSource: string; hypothesis: string | null; rationale: string | null; effort: number; priority: number; sopUrl: string | null; sopNotes: string | null; condHealthyEconomics: boolean; condOptimizationDone: boolean; condHasCapacity: boolean; condRemovedSelf: boolean; createdAt: Date; }

const CONDITIONS = [
  { key: "condHealthyEconomics", label: "Zdravé jednotkové ekonomiky" },
  { key: "condOptimizationDone", label: "Optimalizace nepřináší velké výsledky" },
  { key: "condHasCapacity", label: "Mám kapacity (tým, cashflow, systém)" },
  { key: "condRemovedSelf", label: "Vyndal jsem sebe z procesů" },
];

export function ExpandClient({ initialOpportunities }: { initialOpportunities: ExpandOpportunity[] }) {
  const [opps, setOpps] = useState(initialOpportunities);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<ExpandOpportunity | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({ modelSource: "", hypothesis: "", rationale: "", effort: 5, priority: 5, sopUrl: "", sopNotes: "" });

  const conditionsCount = (opp: ExpandOpportunity) => [opp.condHealthyEconomics, opp.condOptimizationDone, opp.condHasCapacity, opp.condRemovedSelf].filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const res = await fetch("/api/expand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, sopUrl: form.sopUrl || undefined }) });
      const data = await res.json();
      if (res.ok) { setOpps([data.data, ...opps]); setShowForm(false); setForm({ modelSource: "", hypothesis: "", rationale: "", effort: 5, priority: 5, sopUrl: "", sopNotes: "" }); }
    } finally { setIsLoading(false); }
  };

  const handleToggleCondition = async (opp: ExpandOpportunity, key: string, value: boolean) => {
    const res = await fetch(`/api/expand/${opp.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: value }) });
    const data = await res.json();
    if (res.ok) {
      const updated = { ...opp, [key]: value };
      setOpps(opps.map((o) => (o.id === opp.id ? updated : o)));
      if (selected?.id === opp.id) setSelected(updated);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/expand/${id}`, { method: "DELETE" });
    setOpps(opps.filter((o) => o.id !== id)); setSelected(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-5 h-5 text-pink-400" /><h1 className="text-xl font-semibold">Expand</h1><Badge variant="expand">E</Badge></div>
          <p className="text-sm text-muted-foreground">Škáluj co funguje. Duplikace, SOP, automatizace. Jen když jsi ready.</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Nová příležitost</Button>
      </div>

      <div className="p-4 rounded-xl border border-pink-500/20 bg-pink-500/5">
        <p className="text-xs font-medium text-pink-400 mb-2">Podmínky pro Expand</p>
        <div className="grid grid-cols-2 gap-1.5">
          {CONDITIONS.map((c) => <div key={c.key} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Circle className="w-3 h-3 shrink-0 opacity-40" />{c.label}</div>)}
        </div>
      </div>

      {opps.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-4"><TrendingUp className="w-7 h-7 text-pink-400" /></div>
          <h3 className="font-medium mb-2">Žádné příležitosti k expanzi</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Škáluj to co funguje. Nejdřív vybuduj zdravé základy.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat příležitost</Button>
        </div>
      )}

      <div className="space-y-2">
        {opps.map((opp) => {
          const conds = conditionsCount(opp);
          const ready = conds === 4;
          return (
            <button key={opp.id} onClick={() => setSelected(opp)} className="w-full text-left p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated transition-all duration-150">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{opp.modelSource}</p>
                  {opp.hypothesis && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{opp.hypothesis}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium border", ready ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-surface-elevated border-border text-muted-foreground")}>{ready ? "Ready" : `${conds}/4`}</span>
                  <span className="text-xs text-muted-foreground">P:{opp.priority}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nová příležitost k expanzi</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5"><Label>Koho a co modeluji? *</Label><Input placeholder="Např. XY agency — jejich email nurture sekvence" value={form.modelSource} onChange={(e) => setForm({ ...form, modelSource: e.target.value })} required /></div>
            <div className="space-y-1.5"><Label>Hypotéza</Label><Textarea placeholder="Pokud X přidáme/zduplikujeme, pak Y..." value={form.hypothesis} onChange={(e) => setForm({ ...form, hypothesis: e.target.value })} rows={2} /></div>
            <div className="space-y-1.5"><Label>Proč má smysl</Label><Textarea placeholder="Důvod proč to sedí na náš byznys..." value={form.rationale} onChange={(e) => setForm({ ...form, rationale: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Náročnost (1-10)</Label><Input type="number" min="1" max="10" value={form.effort} onChange={(e) => setForm({ ...form, effort: parseInt(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Priorita (1-10)</Label><Input type="number" min="1" max="10" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>SOP / šablona URL</Label><Input type="url" placeholder="https://..." value={form.sopUrl} onChange={(e) => setForm({ ...form, sopUrl: e.target.value })} /></div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Zrušit</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Ukládám..." : "Uložit"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        {selected && (
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="pr-6">{selected.modelSource}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              {selected.hypothesis && <div className="p-3 rounded-lg bg-surface-elevated border border-border"><p className="text-xs text-muted-foreground mb-1">Hypotéza</p><p className="text-sm">{selected.hypothesis}</p></div>}
              {selected.rationale && <p className="text-sm text-muted-foreground">{selected.rationale}</p>}
              <div className="flex gap-4 text-xs text-muted-foreground"><span>Náročnost: <b className="text-foreground">{selected.effort}</b></span><span>Priorita: <b className="text-foreground">{selected.priority}</b></span></div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Podmínky pro spuštění</p>
                {CONDITIONS.map((c) => {
                  const checked = selected[c.key as keyof ExpandOpportunity] as boolean;
                  return (
                    <button key={c.key} onClick={() => handleToggleCondition(selected, c.key, !checked)} className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-elevated transition-colors text-left">
                      {checked ? <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" /> : <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />}
                      <span className={cn("text-sm", !checked && "text-muted-foreground")}>{c.label}</span>
                    </button>
                  );
                })}
              </div>
              {selected.sopUrl && <a href={selected.sopUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-primary hover:underline" onClick={(e) => e.stopPropagation()}><ExternalLink className="w-3 h-3" />Otevřít SOP</a>}
            </div>
            <DialogFooter>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(selected.id)} className="text-destructive hover:text-destructive mr-auto"><Trash2 className="w-4 h-4" />Smazat</Button>
              <Button variant="ghost" onClick={() => setSelected(null)}>Zavřít</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
