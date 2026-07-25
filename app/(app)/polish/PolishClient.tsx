"use client";
import { useState } from "react";
import { Sparkles, Plus, CheckCheck, Trash2, FlaskConical, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface PolishTest { id: string; subject: string; hypothesis: string | null; priority: number; expectedResult: string | null; actualResult: string | null; lessonLearned: string | null; metricsBefore: string | null; metricsAfter: string | null; status: string; initiative: { title: string } | null; createdAt: Date; }

export function PolishClient({ initialTests, initiatives }: { initialTests: PolishTest[]; initiatives: { id: string; title: string }[] }) {
  const [tests, setTests] = useState(initialTests);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<PolishTest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [form, setForm] = useState({ subject: "", hypothesis: "", priority: 5, expectedResult: "", metricsBefore: "", initiativeId: "" });
  const [editFields, setEditFields] = useState({ actualResult: "", metricsAfter: "", lessonLearned: "" });

  const filtered = filterStatus === "ALL" ? tests : tests.filter((t) => t.status === filterStatus);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const res = await fetch("/api/polish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, initiativeId: form.initiativeId || undefined }) });
      const data = await res.json();
      if (res.ok) { setTests([data.data, ...tests]); setShowForm(false); setForm({ subject: "", hypothesis: "", priority: 5, expectedResult: "", metricsBefore: "", initiativeId: "" }); }
    } finally { setIsLoading(false); }
  };

  const handleConclude = async (test: PolishTest) => {
    const res = await fetch(`/api/polish/${test.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "CONCLUDED", actualResult: editFields.actualResult || test.actualResult, metricsAfter: editFields.metricsAfter || test.metricsAfter, lessonLearned: editFields.lessonLearned || test.lessonLearned }) });
    const data = await res.json();
    if (res.ok) { setTests(tests.map((t) => (t.id === test.id ? data.data : t))); setSelected(data.data); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/polish/${id}`, { method: "DELETE" });
    setTests(tests.filter((t) => t.id !== id)); setSelected(null);
  };

  const priorityColor = (p: number) => p >= 8 ? "text-red-400" : p >= 5 ? "text-amber-400" : "text-muted-foreground";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1"><Sparkles className="w-5 h-5 text-green-400" /><h1 className="text-xl font-semibold">Polish</h1><Badge variant="polish">P</Badge></div>
          <p className="text-sm text-muted-foreground">Optimalizace po implementaci. Testuj jedno po druhém, nech test doběhnout.</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Nový test</Button>
      </div>

      <div className="flex gap-1.5">
        {[{ value: "ALL", label: "Vše" }, { value: "RUNNING", label: "Probíhá" }, { value: "CONCLUDED", label: "Ukončeno" }].map((f) => (
          <button key={f.value} onClick={() => setFilterStatus(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${filterStatus === f.value ? "bg-primary/15 text-primary border-primary/20" : "text-muted-foreground border-border hover:bg-surface-elevated"}`}>
            {f.label}{f.value !== "ALL" && <span className="ml-1.5 opacity-60">{tests.filter((t) => t.status === f.value).length}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-4"><FlaskConical className="w-7 h-7 text-green-400" /></div>
          <h3 className="font-medium mb-2">Žádné testy</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Dokumentuj vše — za 2 měsíce zapomeneš.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat první test</Button>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((test) => (
          <button key={test.id} onClick={() => { setSelected(test); setEditFields({ actualResult: test.actualResult || "", metricsAfter: test.metricsAfter || "", lessonLearned: test.lessonLearned || "" }); }}
            className="w-full text-left p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated transition-all duration-150">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{test.subject}</p>
                {test.hypothesis && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{test.hypothesis}</p>}
                {test.initiative && <p className="text-[10px] text-muted-foreground mt-1">z: {test.initiative.title}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={cn("text-xs font-medium", priorityColor(test.priority))}>P:{test.priority}</span>
                <span className={cn("px-2 py-0.5 rounded-md text-xs font-medium border", test.status === "RUNNING" ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-surface-elevated border-border text-muted-foreground")}>
                  {test.status === "RUNNING" ? "Probíhá" : "Ukončeno"}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Nový optimalizační test</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5"><Label>Co testuješ? *</Label><Input placeholder="Např. Nadpis na landing page" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            <div className="space-y-1.5"><Label>Hypotéza</Label><Textarea placeholder="Pokud X, pak Y, protože Z..." value={form.hypothesis} onChange={(e) => setForm({ ...form, hypothesis: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Priorita (1-10)</Label><Input type="number" min="1" max="10" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) })} /></div>
              <div className="space-y-1.5">
                <Label>Iniciativa</Label>
                <Select value={form.initiativeId} onValueChange={(v) => setForm({ ...form, initiativeId: v })}>
                  <SelectTrigger><SelectValue placeholder="Vybrat..." /></SelectTrigger>
                  <SelectContent><SelectItem value="">Bez napojení</SelectItem>{initiatives.map((i) => <SelectItem key={i.id} value={i.id}>{i.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Očekávaný výsledek</Label><Textarea placeholder="Co očekáváš..." value={form.expectedResult} onChange={(e) => setForm({ ...form, expectedResult: e.target.value })} rows={2} /></div>
            <div className="space-y-1.5"><Label>Metriky před (baseline)</Label><Textarea placeholder="CR 2.1%, 45 leadů/týden..." value={form.metricsBefore} onChange={(e) => setForm({ ...form, metricsBefore: e.target.value })} rows={2} /></div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Zrušit</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Ukládám..." : "Spustit test"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        {selected && (
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="pr-6">{selected.subject}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Badge variant={selected.status === "RUNNING" ? "success" : "secondary"}>
                  {selected.status === "RUNNING" ? <Play className="w-3 h-3" /> : <CheckCheck className="w-3 h-3" />}
                  {selected.status === "RUNNING" ? "Probíhá" : "Ukončeno"}
                </Badge>
                <Badge variant="secondary">Priorita: {selected.priority}</Badge>
              </div>
              {selected.hypothesis && <div className="p-3 rounded-lg bg-surface-elevated border border-border"><p className="text-xs text-muted-foreground mb-1">Hypotéza</p><p className="text-sm">{selected.hypothesis}</p></div>}
              <div className="grid grid-cols-2 gap-3">
                {selected.metricsBefore && <div className="p-3 rounded-lg bg-surface-elevated border border-border"><p className="text-xs text-muted-foreground mb-1">Před</p><p className="text-sm">{selected.metricsBefore}</p></div>}
                {selected.metricsAfter
                  ? <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20"><p className="text-xs text-muted-foreground mb-1">Po</p><p className="text-sm">{selected.metricsAfter}</p></div>
                  : selected.status === "RUNNING" && <div className="space-y-1.5"><Label>Metriky po testu</Label><Textarea placeholder="Výsledky..." value={editFields.metricsAfter} onChange={(e) => setEditFields({ ...editFields, metricsAfter: e.target.value })} rows={3} /></div>
                }
              </div>
              {selected.status === "RUNNING" && (
                <>
                  <div className="space-y-1.5"><Label>Konečný výsledek</Label><Textarea placeholder="Co se reálně stalo..." value={editFields.actualResult} onChange={(e) => setEditFields({ ...editFields, actualResult: e.target.value })} rows={2} /></div>
                  <div className="space-y-1.5"><Label>Co jsem se naučil</Label><Textarea placeholder="Klíčový poznatek..." value={editFields.lessonLearned} onChange={(e) => setEditFields({ ...editFields, lessonLearned: e.target.value })} rows={2} /></div>
                  <Button onClick={() => handleConclude(selected)} className="w-full"><CheckCheck className="w-4 h-4" />Ukončit test a uložit výsledky</Button>
                </>
              )}
              {selected.status === "CONCLUDED" && selected.lessonLearned && (
                <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/20"><p className="text-xs text-violet-400 mb-1">Klíčový poznatek</p><p className="text-sm">{selected.lessonLearned}</p></div>
              )}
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
