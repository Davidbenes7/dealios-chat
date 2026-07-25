import { signIn } from "@/auth";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Chrome } from "lucide-react";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-pink-600/8 rounded-full blur-3xl" />
      </div>
      <div className="relative w-full max-w-md px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/15 border border-primary/20 mb-5">
            <span className="text-2xl font-bold gradient-text">S</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight"><span className="gradient-text">SWIPE</span> App</h1>
          <p className="mt-2 text-muted-foreground text-sm">Growth Operating Cockpit</p>
          <p className="mt-1 text-muted-foreground/60 text-xs">by SwipeScale</p>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-8 swipe-glow">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Přihlásit se</h2>
            <p className="text-sm text-muted-foreground mt-1">Pokračuj jako tvůj Google účet</p>
          </div>
          <form action={async () => { "use server"; await signIn("google", { redirectTo: "/dashboard" }); }}>
            <button type="submit" className="w-full flex items-center justify-center gap-3 h-11 px-4 rounded-lg border border-border bg-surface-elevated hover:bg-surface-elevated/80 text-sm font-medium transition-all duration-150 hover:border-primary/30 active:scale-[0.98]">
              <Chrome className="w-5 h-5 text-muted-foreground" />
              Přihlásit se přes Google
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-muted-foreground/60">Přihlášením souhlasíš s podmínkami užití SwipeScale.</p>
        </div>
        <p className="text-center mt-8 text-xs text-muted-foreground/40 italic">"Momentum &gt; dokonalost. Data &gt; ego."</p>
      </div>
    </div>
  );
}
