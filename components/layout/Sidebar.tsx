"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ScanSearch, Scale, Zap, Sparkles, TrendingUp, Settings, LogOut } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, stage: null },
  { href: "/scan", label: "Scan", icon: ScanSearch, stage: "S" },
  { href: "/weight", label: "Weight", icon: Scale, stage: "W" },
  { href: "/implement", label: "Implement", icon: Zap, stage: "I" },
  { href: "/polish", label: "Polish", icon: Sparkles, stage: "P" },
  { href: "/expand", label: "Expand", icon: TrendingUp, stage: "E" },
];

interface SidebarProps {
  user?: { name?: string | null; email?: string | null; image?: string | null };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-[220px] shrink-0 flex flex-col h-screen border-r border-border bg-surface sticky top-0">
      <div className="px-5 py-5 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
            <span className="text-sm font-bold gradient-text">S</span>
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight">SWIPE</span>
            <span className="block text-[10px] text-muted-foreground leading-none">by SwipeScale</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 group border",
                isActive
                  ? "bg-primary/10 border-primary/20 text-foreground"
                  : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground border-transparent"
              )}
            >
              <Icon className={cn("w-4 h-4 shrink-0 transition-colors", isActive ? "text-primary" : "group-hover:text-foreground")} />
              <span className="font-medium">{item.label}</span>
              {item.stage && (
                <span className={cn("ml-auto text-[10px] font-bold opacity-40", isActive && "opacity-70")}>{item.stage}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4 space-y-0.5 border-t border-border pt-3">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 group border",
            pathname === "/settings" ? "bg-primary/10 border-primary/20 text-foreground" : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground border-transparent"
          )}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="font-medium">Nastavení</span>
        </Link>

        {user && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 mt-1">
            {user.image ? (
              <Image src={user.image} alt={user.name || ""} width={28} height={28} className="rounded-full border border-border" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-xs font-medium">
                {user.name?.[0] || user.email?.[0] || "?"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{user.name || user.email}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
            </div>
            <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-muted-foreground/50 hover:text-muted-foreground transition-colors" title="Odhlásit se">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
