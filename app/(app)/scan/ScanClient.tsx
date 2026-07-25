"use client";
import { useState } from "react";
import { ScanInsight } from "@prisma/client";
import { Plus, ScanSearch, ExternalLink, Lightbulb, GitBranch, AlertTriangle, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatRelative } from "@/lib/utils";

const CATEGORIES = [
  { value: "OFFER", label: "Nabídka/Produkt" }, { value: "FUNNEL", label: "Akviziční funnel" },
  { value: "MESSAGING", label: "Messaging" }, { value: "SALES_PAGE", label: "Sales Page" },
  { value: "ADS", label: "Reklamy" }, { value: "VSL", label: "VSL" },
  { value: "WEBINAR", label: "Webinář" }, { value: "DELIVERY", label: "Doručení výsledků" },
  { value: "OTHER", label: "Jiné" },
];
const SOURCE_TYPES = [
  { value: "COMPETITOR_RESEARCH", label: "Analýza konkurence" }, { value: "CLIENT_CALL", label: "Klientský call" },
  { value: "AI_RESEARCH", label: "AI výzkum" }, { value: "AD_LIBRARY", label: "Ad Library" },
  { value: "SOCIAL_MEDIA", label: "Sociální sítě" }, { value: "INDUSTRY_REPORT", label: "Industry report" },
  { value: "OTHER", label: "Jiné" },
];

interface ScanClientProps { initialInsights: ScanInsight[]; }

export function ScanClient({ initialInsights }: ScanClientProps) {
  const [insights, setInsights] = useState(initialInsights);
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<ScanInsight | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", sourceUrl: "", sourceType: "COMPETITOR_RESEARCH",
    category: "OFFER", competitorName: "", competitorRank: "",
    isOpportunity: false, isPattern: false, isWarning: false,
  });

  const filtered = filter === "ALL" ? insights : insights.filter((i) => i.category === filter);

  const resetForm = () => setForm({ title: "", description: "", sourceUrl: "", sourceType: "COMPETITOR_RESEARCH", category: "OFFER", competitorName: "", competitorRank: "", isOpportunity: false, isPattern: false, isWarning: false });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/api/scan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, competitorRank: form.competitorRank ? parseInt(form.competitorRank) : undefined, sourceUrl: form.sourceUrl || undefined }),
      });
      const data = await res.json();
      if (res.ok) { setInsights([data.data, ...insights]); setShowForm(false); resetForm(); }
    } finally { setIsLoading(false); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/scan/${id}`, { method: "DELETE" });
    setInsights(insights.filter((i) => i.id !== id));
    if (selectedInsight?.id === id) setSelectedInsight(null);
  };

  const handleAiSummarize = async (insight: ScanInsight) => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ insightId: insight.id }) });
      const data = await res.json();
      if (res.ok && data.data) {
        const updated = { ...insight, aiSummary: data.data.summary, aiAction: data.data.action };
        setInsights(insights.map((i) => (i.id === insight.id ? updated : i)));
        setSelectedInsight(updated);
      }
    } finally { setAiLoading(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ScanSearch className="w-5 h-5 text-blue-400" />
            <h1 className="text-xl font-semibold">Scan</h1>
            <Badge variant="scan">S</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Zmapuj vzory, trh a konkurenci. Hledej co funguje a proč.</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat insight</Button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[{ value: "ALL", label: "Vše" }, ...CATEGORIES].map((cat) => (
          <button key={cat.value} onClick={() => setFilter(cat.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${filter === cat.value ? "bg-primary/15 text-primary border-primary/20" : "text-muted-foreground border-border hover:bg-surface-elevated"}`}>
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
            <ScanSearch className="w-7 h-7 text-blue-400" />
          </div>
          <h3 className="font-medium mb-2">Žádné insighty</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Analyzuj 3-5 hráčů které reálně můžeš modelovat. Hledej společné vzorce.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Přidat první insight</Button>
        </div>
      )}

      <div className="grid gap-3">
        {filtered.map((insight) => (
          <button key={insight.id} onClick={() => setSelectedInsight(insight)}
            className="w-full text-left p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:bg-surface-elevated transition-all duration-150 group">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="font-medium text-sm">{insight.title}</span>
                  {insight.isOpportunity && <span className="text-xs text-amber-400 flex items-center gap-0.5"><Lightbulb className="w-3 h-3" />Příležitost</span>}
                  {insight.isPattern && <span className="text-xs text-blue-400 flex items-center gap-0.5"><GitBranch className="w-3 h-3" />Vzor</span>}
                  {insight.isWarning && <span className="text-xs text-red-400 flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" />Varování</span>}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="scan" className="text-[10px]">{CATEGORIES.find((c) => c.value === insight.category)?.label}</Badge>
                  {insight.competitorName && <span className="text-xs text-muted-foreground">{insight.competitorName}{insight.competitorRank && ` #${insight.competitorRank}`}</span>}
                  {insight.aiSummary && <span className="text-xs text-violet-400 flex items-center gap-0.5"><Sparkles className="w-3 h-3" />AI</span>}
                </div>
                {insight.description && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{insight.description}</p>}
              </div>
              <span className="text-[10px] text-muted-foreground/50 shrink-0 mt-0.5">{formatRelative(insight.createdAt)}</span>
            </div>
          </button>
        ))}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Přidat insight</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Co jsi zjistil? *</Label>
              <Input id="title" placeholder="Např. Konkurent X používá VSL na cold traffic" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kategorie</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Zdroj</Label>
                <Select value={form.sourceType} onValueChange={(v) => setForm({ ...form, sourceType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SOURCE_TYPES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cn">Hráč (název)</Label>
                <Input id="cn" placeholder="Competitor X" value={form.competitorName} onChange={(e) => setForm({ ...form, competitorName: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cr">Pořadí (1-5)</Label>
                <Input id="cr" type="number" min="1" max="5" placeholder="1" value={form.competitorRank} onChange={(e) => setForm({ ...form, competitorRank: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desc">Popis / poznámky</Label>
              <Textarea id="desc" placeholder="Jak vydělávají, proč to funguje..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="url">URL zdroje</Label>
              <Input id="url" type="url" placeholder="https://..." value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} />
            </div>
            <div className="flex gap-4">
              {[{ key: "isOpportunity", label: "💡 Příležitost" }, { key: "isPattern", label: "🔀 Vzor" }, { key: "isWarning", label: "⚠️ Varování" }].map((tag) => (
                <label key={tag.key} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={form[tag.key as keyof typeof form] as boolean} onChange={(e) => setForm({ ...form, [tag.key]: e.target.checked })} className="rounded border-border" />
                  <span className="text-sm text-muted-foreground">{tag.label}</span>
                </label>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Zrušit</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? "Ukládám..." : "Uložit insight"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedInsight} onOpenChange={() => setSelectedInsight(null)}>
        {selectedInsight && (
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="pr-6">{selectedInsight.title}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="scan">{CATEGORIES.find((c) => c.value === selectedInsight.category)?.label}</Badge>
                <Badge variant="secondary">{SOURCE_TYPES.find((s) => s.value === selectedInsight.sourceType)?.label}</Badge>
                {selectedInsight.competitorName && <Badge variant="outline">{selectedInsight.competitorName}{selectedInsight.competitorRank && ` #${selectedInsight.competitorRank}`}</Badge>}
              </div>
              {selectedInsight.description && <p className="text-sm text-muted-foreground">{selectedInsight.description}</p>}
              {selectedInsight.sourceUrl && (
                <a href={selectedInsight.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-primary hover:underline">
                  <ExternalLink className="w-3 h-3" />Otevřít zdroj
                </a>
              )}
              {selectedInsight.aiSummary ? (
                <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-violet-400"><Sparkles className="w-3.5 h-3.5" />AI Shrnutí</div>
                  <p className="text-sm">{selectedInsight.aiSummary}</p>
                  {selectedInsight.aiAction && <div className="mt-2 pt-2 border-t border-violet-500/20"><p className="text-xs text-muted-foreground mb-0.5">Navrhovaná akce:</p><p className="text-sm font-medium">{selectedInsight.aiAction}</p></div>}
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => handleAiSummarize(selectedInsight)} disabled={aiLoading} className="w-full">
                  <Sparkles className="w-4 h-4" />{aiLoading ? "AI pracuje..." : "Nech AI shrnout + navrhnout akci"}
                </Button>
              )}
            </div>
            <DialogFooter>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedInsight.id)} className="text-destructive hover:text-destructive mr-auto"><Trash2 className="w-4 h-4" />Smazat</Button>
              <Button variant="ghost" onClick={() => setSelectedInsight(null)}>Zavřít</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
