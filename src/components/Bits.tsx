import { cn } from "@/lib/utils";

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-muted-foreground", className)}>
      <span className="h-px w-6 bg-current opacity-40" />
      {children}
    </span>
  );
}

export function Stamp({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block px-2.5 py-0.5 -rotate-2 font-mono text-[10px] uppercase tracking-widest text-ink bg-mustard/70 ink-stamp">
      {children}
    </span>
  );
}

export function CostBars({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="space-y-3">
      <div className="flex h-3 rounded-full overflow-hidden bg-secondary">
        {data.map((d) => (
          <div key={d.label} style={{ width: `${(d.value / total) * 100}%`, background: d.color }} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: d.color }} />
            <span className="text-foreground/80">{d.label}</span>
            <span className="ml-auto font-mono text-xs">${d.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
