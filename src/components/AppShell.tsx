import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Compass, LayoutGrid, Map, Search, Wallet, ListChecks, NotebookPen, User, BarChart3, Sparkles } from "lucide-react";
import compass from "@/assets/compass.png";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/trips", label: "My Trips", icon: Map },
  { to: "/cities", label: "Cities", icon: Compass },
  { to: "/activities", label: "Activities", icon: Sparkles },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/packing", label: "Packing", icon: ListChecks },
  { to: "/notes", label: "Journal", icon: NotebookPen },
  { to: "/admin", label: "Analytics", icon: BarChart3 },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  return (
    <div className="min-h-screen flex bg-cream-grain">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground sticky top-0 h-screen">
        <Link to="/" className="px-6 pt-7 pb-5 flex items-center gap-3 border-b border-sidebar-border">
          <div className="size-9 rounded-lg bg-terracotta grid place-items-center text-cream font-display text-xl font-semibold">T</div>
          <div>
            <div className="font-display text-xl leading-none">Traveloop</div>
            <div className="text-[11px] tracking-[0.18em] uppercase text-sage mt-1">Est. 2026</div>
          </div>
        </Link>
        <nav className="flex-1 px-3 py-5 space-y-0.5">
          {nav.map((n) => {
            const active = loc.pathname.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  active ? "bg-sidebar-accent text-cream" : "text-sidebar-foreground/70 hover:text-cream hover:bg-sidebar-accent/60",
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} />
                {n.label}
                {active && <span className="ml-auto size-1.5 rounded-full bg-terracotta" />}
              </Link>
            );
          })}
        </nav>
        <div className="px-5 pb-6 pt-4 border-t border-sidebar-border">
          <div className="relative rounded-xl bg-sidebar-accent/60 p-4 overflow-hidden">
            <img src={compass} alt="" className="absolute -right-6 -bottom-6 w-28 opacity-30" />
            <div className="font-display text-base text-cream leading-tight">Plan a new journey</div>
            <p className="text-xs text-sage mt-1 mb-3">Start from a blank page or a curated route.</p>
            <Link to="/trips/new" className="inline-flex items-center gap-1.5 text-xs font-medium text-cream bg-terracotta px-3 py-1.5 rounded-md hover:bg-terracotta/90">
              New trip →
            </Link>
          </div>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 backdrop-blur-md bg-cream/80 border-b border-border">
          <div className="flex items-center gap-4 px-5 lg:px-10 h-16">
            <Link to="/" className="lg:hidden flex items-center gap-2">
              <div className="size-7 rounded-md bg-ink grid place-items-center text-cream font-display text-sm">T</div>
              <span className="font-display text-lg">Traveloop</span>
            </Link>
            <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
              <div className="flex items-center gap-2 w-full px-3 py-2 rounded-md bg-paper border border-border text-sm text-muted-foreground">
                <Search className="size-4" />
                <span>Search trips, cities, activities…</span>
                <kbd className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded border border-border bg-cream">⌘K</kbd>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden sm:inline text-xs uppercase tracking-[0.2em] text-muted-foreground">Welcome back</span>
              <Link to="/profile" className="flex items-center gap-2 group">
                <div className="size-9 rounded-full bg-gradient-to-br from-terracotta to-mustard grid place-items-center text-cream font-display text-sm">A</div>
              </Link>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border px-5 lg:px-10 py-6 text-xs text-muted-foreground flex flex-wrap gap-4 justify-between">
          <span>© 2026 Traveloop · A travel atelier</span>
          <span className="font-mono">v0.1 · paper edition</span>
        </footer>
      </div>
    </div>
  );
}
