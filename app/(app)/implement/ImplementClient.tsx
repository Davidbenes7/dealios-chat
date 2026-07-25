"use client";
import { useState } from "react";
import { Zap, Plus, CheckCircle2, Circle, Trash2, ExternalLink, Link, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate, cn } from "@/lib/utils";

interface Step { id: string; text: string; completed: boolean; order: number; }
interface Asset { id: string; label: string; url: string; assetType: string; }
interface WeightRef { subject: string; extScore: number | null; }
interface Initiative { id: string; title: string; description: string | null; status: string; deadline: Date | null; owner: string | null; steps: Step[]; linkedAssets: Asset[]; weightItem: WeightRef | null; createdAt: Date; }
interface WeightOption { id: string; subject: string; extScore: number | null; }

const STATUS_CONFIG = {
  WAITING: { label: "Čeká", color: "text-muted-foreground", bg: "bg-surface-elevated border-border" },
  IN_PROGRESS: { label: "Probíhá", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
  DONE: { label: "Hotovo", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
  BLOCKED: { label: "Blokováno", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
};

export function ImplementClient({ initialInitiatives, weightItems }: { initialInitiatives: Initiative[]; weightItems: WeightOption[] }) {
  const [initiatives, setInitiatives] = useState(initialInitiatives);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Initiative | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [newStepText, setNewStepText] = useState("");
  const [newAssetLabel, setNewAssetLabel] = useState("");
  const [newAssetUrl, setNewAssetUrl] = useState("");
  const [form, setForm] = useState({ title: "", description: "", deadline: "", owner: "", weightItemId: "", steps: [""] });

  const filtered = filterStatus === "ALL" ? initiatives : initiatives.filter((i) => i.status === filterStatus);
  const progress = (initiative: Initiative) => !initiative.steps.length ? 0 : Math.round((initiative.steps.filter((s) => s.completed).length / initiative.steps.length) * 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const res = await fetch("/api/implement", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, weightItemId: form.weightItemId || undefined, deadline: form.deadline || undefined, steps: form.steps.filter(Boolean) }) });
      const data = await res.json();
      if (res.ok) { setInitiatives([data.data, ...initiatives]); setShowForm(false); setForm({ title: "", description: "", deadline: "", owner: "", weightItemId: "", steps: [""] }); }
    } finally { setIsLoading(false); }
  };

  const handleStatusChange = async (initiative: Initiative, status: string) => {
    const res = await fetch(`/api/implement/${initiative.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await res.json();
    if (res.ok) {
      const updated = { ...initiative, status };
      setInitiatives(initiatives.map((i) => (i.id === initiative.id ? updated : i)));
      if (selected?.id === initiative.id) setSelected(updated);
    }
  };

  const handleToggleStep = async (initiative: Initiative, stepId: string, completed: boolean) => {
    const res = await fetch(`/api/implement/${initiative.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "toggle_step", stepId, completed }) });
    const data = await res.json();
    if (res.ok) {
      const updatedSteps = initiative.steps.map((s) => s.id === stepId ? { ...s, completed } : s);
      const updated = { ...initiative, steps: updatedSteps };
      setInitiatives(initiatives.map((i) => (i.id === initiative.id ? updated : i)));
      if (selected?.id === initiative.id) setSelected(updated);
    }
  };

  const handleAddStep = async (initiative: Initiative) => {
    if (!newStepText.trim()) return;
    const res = await fetch(`/api/implement/${initiative.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_step", text: newStepText }) });
    const data = await res.json();
    if (res.ok) {
      setNewStepText("");
      const updatedSteps = data.data.steps;
      setInitiatives(initiatives.map((i) => (i.id === initiative.id ? { ...i, steps: updatedSteps } : i)));
      if (selected?.id === initiative.id) setSelected({ ...selected, steps: updatedSteps });
    }
  };

  const handleAddAsset = async (initiative: Initiative) => {
    if (!newAssetLabel.trim() || !newAssetUrl.trim()) return;
    const res = await fetch(`/api/implement/${initiative.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_asset", label: newAssetLabel, url: newAssetUrl }) });
    const data = await res.json();
    if (res.ok) {
      setNewAssetLabel(""); setNewAssetUrl("");
      const updated = { ...initiative, linkedAssets: [...initiative.linkedAssets, data.data] };
      setInitiatives(initiatives.map((i) => (i.id === initiative.id ? updated : i)));
      if (selected?.id === initiative.id) setSelected(updated);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/implement/${id}`, { method: "DELETE" });
    setInitiatives(initiatives.filter((i) => i.id !== id)); setSelected(null);
  };

  const handleAiSuggestTests = async (initiative: Initiative) => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/suggest-tests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initiativeId: initiative.id }) });
      if (res.ok) window.location.href = `/polish`;
    } finally { setAiLoading(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1"><Zap className="w-5 h-5 text-violet-400" /><h1 className="text-xl font-semibold">Implement</h1><Badge variant="implement">I</Badge></div>
          <p className="text-sm text-muted-foreground">Převeď poznatek do konkrétní akce. Kroky, deadline, výsledek.</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Nová iniciativa</Button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[{ value: "ALL", label: "Vše" }, ...Object.entries(STATUS_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))].map((s) => (
          <button key={s.value} onClick={() => setFilterStatus(s.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${filterStatus === s.value ? "bg-primary/15 text-primary border-primary/20" : "text-muted-foreground border-border hover:bg-surface-elevated"}`}>
            {s.label}{s.value !== "ALL" && <span className="ml-1.5 opacity-60">{initiatives.filter((i) => i.status === s.value).length}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4"><Zap className="w-7 h-7 text-violet-400" /></div>
          <h3 className="font-medium mb-2">Žádné iniciativy</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Neboj se ošklivého startu — spusť a optimalizuj.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Vytvořit první iniciativu</Button>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((initiative) => {
          const pct = progress(initiative);
          const status = STATUS_CONFIG[initiative.status as keyof typeof STATUS_CONFIG];
          return (
            <button key={initiative.id} onClick={() => setSelected(initiative)} className="w-full text-left p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated transition-all duration-150">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{initiative.title}</p>
                  {initiative.weightItem && <p className="text-xs text-muted-foreground mt-0.5">z Weight: {initiative.weightItem.subject}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {initiative.deadline && <span className="text-xs text-muted-foreground">{formatDate(initiative.deadline)}</span>}
                  <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium border", status.bg, status.color)}>{status.label}</span>
                </div>
              </div>
              {initiative.steps.length > 0 && (
                <div className="space-y-1.5">
                  <Progress value={pct} className="h-1" />
                  <p className="text-[10px] text-muted-foreground">{initiative.steps.filter((s) => s.completed).length}/{initiative.steps.length} kroků dokončeno</p>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nová iniciativa</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5"><Label>Název *</Label><Input placeholder="Co konkrétně implementuješ?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
            {weightItems.length > 0 && (
              <div className="space-y-1.5">
                <Label>Navázat na Weight</Label>
                <Select value={form.weightItemId} onValueChange={(v) => setForm({ ...form, weightItemId: v })}>
                  <SelectTrigger><SelectValue placeholder="Vybrat..." /></SelectTrigger>
                  <SelectContent><SelectItem value="">Bez napojení</SelectItem>{weightItems.map((w) => <SelectItem key={w.id} value={w.id}>{w.subject}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5"><Label>Popis</Label><Textarea placeholder="Jak to budeš implementovat..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Deadline</Label><Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Owner</Label><Input placeholder="Kdo to dělá?" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} /></div>
            </div>
            <div className="space-y-2">
              <Label>Kroky</Label>
              {form.steps.map((step, i) => (
                <div key={i} className="flex gap-2">
                  <Input placeholder={`Krok ${i + 1}...`} value={step} onChange={(e) => { const updated = [...form.steps]; updated[i] = e.target.value; setForm({ ...form, steps: updated }); }} />
                  {i === form.steps.length - 1 && <Button type="button" variant="outline" size="icon" onClick={() => setForm({ ...form, steps: [...form.steps, ""] })}><Plus className="w-4 h-4" /></Button>}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Zrušit</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Ukládám..." : "Vytvořit"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selected} onOpenChange={() => { setSelected(null); setNewStepText(""); setNewAssetLabel(""); setNewAssetUrl(""); }}>
        {selected && (
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="pr-6">{selected.title}</DialogTitle></DialogHeader>
            <div className="space-y-5">
              <div className="flex gap-1.5 flex-wrap">
                {Object.entries(STATUS_CONFIG).map(([value, cfg]) => (
                  <button key={value} onClick={() => handleStatusChange(selected, value)}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all", selected.status === value ? `${cfg.bg} ${cfg.color}` : "border-border text-muted-foreground hover:bg-surface-elevated")}>
                    {cfg.label}
                  </button>
                ))}
              </div>
              {selected.description && <p className="text-sm text-muted-foreground">{selected.description}</p>}
              <div className="flex gap-4 text-xs text-muted-foreground">
                {selected.deadline && <span>Deadline: <b className="text-foreground">{formatDate(selected.deadline)}</b></span>}
                {selected.owner && <span>Owner: <b className="text-foreground">{selected.owner}</b></span>}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground">Kroky</p>
                  {selected.steps.length > 0 && <span className="text-xs text-muted-foreground">{selected.steps.filter((s) => s.completed).length}/{selected.steps.length}</span>}
                </div>
                <Progress value={progress(selected)} className="h-1" />
                <div className="space-y-1.5">
                  {selected.steps.map((step) => (
                    <button key={step.id} onClick={() => handleToggleStep(selected, step.id, !step.completed)} className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-elevated transition-colors text-left">
                      {step.completed ? <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" /> : <Circle className="w-4 h-4 text-muted-foreground/50 shrink-0" />}
                      <span className={cn("text-sm", step.completed && "line-through text-muted-foreground")}>{step.text}</span>
                    </button>
                  ))}
                  <div className="flex gap-2 mt-2">
                    <Input placeholder="Přidat krok..." value={newStepText} onChange={(e) => setNewStepText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddStep(selected); } }} className="text-sm" />
                    <Button type="button" variant="outline" size="icon" onClick={() => handleAddStep(selected)}><Plus className="w-4 h-4" /></Button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">SwipeScale Assets</p>
                {selected.linkedAssets.map((asset) => (
                  <a key={asset.id} href={asset.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-lg bg-surface-elevated border border-border hover:border-primary/30 text-sm" onClick={(e) => e.stopPropagation()}>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />{asset.label}
                  </a>
                ))}
                <div className="flex gap-2">
                  <Input placeholder="Název assetu" value={newAssetLabel} onChange={(e) => setNewAssetLabel(e.target.value)} className="text-sm" />
                  <Input placeholder="URL" value={newAssetUrl} onChange={(e) => setNewAssetUrl(e.target.value)} className="text-sm" />
                  <Button type="button" variant="outline" size="icon" onClick={() => handleAddAsset(selected)}><Link className="w-4 h-4" /></Button>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleAiSuggestTests(selected)} disabled={aiLoading} className="w-full">
                <Sparkles className="w-4 h-4" />{aiLoading ? "AI pracuje..." : "AI navrhne optimalizační testy"}
              </Button>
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
