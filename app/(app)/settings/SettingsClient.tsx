"use client";
import { useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";

interface SettingsClientProps {
  workspace: { id: string; businessName: string | null; swipescaleBaseUrl: string | null; hasApiKey: boolean };
  user: { name: string | null; email: string | null; image: string | null };
}

export function SettingsClient({ workspace, user }: SettingsClientProps) {
  const [businessName, setBusinessName] = useState(workspace.businessName || "");
  const [swipescaleBaseUrl, setSwipescaleBaseUrl] = useState(workspace.swipescaleBaseUrl || "");
  const [anthropicApiKey, setAnthropicApiKey] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true); setSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName: businessName || null, swipescaleBaseUrl: swipescaleBaseUrl || null, anthropicApiKey: anthropicApiKey || undefined }),
      });
      if (res.ok) { setSaved(true); setAnthropicApiKey(""); setTimeout(() => setSaved(false), 3000); }
    } finally { setIsSaving(false); }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-lg">
      <div>
        <div className="flex items-center gap-2 mb-1"><Settings className="w-5 h-5 text-muted-foreground" /><h1 className="text-xl font-semibold">Nastavení</h1></div>
        <p className="text-sm text-muted-foreground">Profil, integrace a AI konfigurace.</p>
      </div>

      {/* User info */}
      <div className="p-5 rounded-xl border border-border bg-surface space-y-3">
        <h2 className="text-sm font-semibold">Tvůj účet</h2>
        <div className="flex items-center gap-3">
          {user.image ? (
            <Image src={user.image} alt={user.name || ""} width={40} height={40} className="rounded-full border border-border" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-sm font-medium">{user.name?.[0] || user.email?.[0] || "?"}</div>
          )}
          <div>
            <p className="text-sm font-medium">{user.name || "—"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Přihlášen přes Google. Profil spravuj v Google účtu.</p>
      </div>

      {/* Workspace settings */}
      <form onSubmit={handleSave} className="space-y-5">
        <div className="p-5 rounded-xl border border-border bg-surface space-y-4">
          <h2 className="text-sm font-semibold">Workspace</h2>
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Název byznysu</Label>
            <Input id="businessName" placeholder="Tvůj byznys nebo agentura" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="swipescaleUrl">SwipeScale Base URL</Label>
            <Input id="swipescaleUrl" type="url" placeholder="https://app.swipescale.com/..." value={swipescaleBaseUrl} onChange={(e) => setSwipescaleBaseUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Použije se pro deep linky na funnely, pipeline a kampaně.</p>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-border bg-surface space-y-4">
          <h2 className="text-sm font-semibold">AI — Claude</h2>
          <div className="space-y-1.5">
            <Label htmlFor="apiKey">Anthropic API klíč</Label>
            <Input id="apiKey" type="password" placeholder={workspace.hasApiKey ? "••••••••••••••• (uložen)" : "sk-ant-..."} value={anthropicApiKey} onChange={(e) => setAnthropicApiKey(e.target.value)} />
            <p className="text-xs text-muted-foreground">
              Klíč je šifrovaný a uložený bezpečně. Získej ho na{" "}
              <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">console.anthropic.com</a>.
              {!workspace.hasApiKey && " Bez klíče AI funkce nefungují."}
            </p>
          </div>
        </div>

        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "Ukládám..." : saved ? "Uloženo!" : "Uložit nastavení"}
        </Button>
      </form>
    </div>
  );
}
