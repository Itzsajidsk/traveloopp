import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { SectionLabel } from "@/components/Bits";
import { TrendingUp, Users, MapPinned, Sparkles } from "lucide-react";
import { cities } from "@/lib/mock-data";

export const Route = createFileRoute("/admin")({ component: Admin });

const series = [12, 18, 22, 19, 28, 34, 31, 42, 45, 51, 58, 64];
const months = ["J","F","M","A","M","J","J","A","S","O","N","D"];

function Admin() {
  return (
    <AppShell>
      <div className="px-5 lg:px-10 py-10 max-w-7xl mx-auto">
        <div className="mb-10">
          <SectionLabel>Backstage</SectionLabel>
          <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">Analytics.</h1>
          <p className="mt-2 text-foreground/70">A look at platform pulse for the past year.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Users, label: "Active travelers", v: "12,847", d: "+18% MoM", color: "text-forest" },
            { icon: MapPinned, label: "Trips created", v: "3,142", d: "+9% MoM", color: "text-forest" },
            { icon: Sparkles, label: "Activities saved", v: "28,901", d: "+24%", color: "text-forest" },
            { icon: TrendingUp, label: "Conversion", v: "6.4%", d: "−0.3%", color: "text-destructive" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-paper border border-border p-5">
              <s.icon className="size-5 text-terracotta"/>
              <div className="mt-4 font-display text-3xl">{s.v}</div>
              <div className="text-sm">{s.label}</div>
              <div className={`text-xs mt-1 ${s.color}`}>{s.d}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 rounded-2xl bg-paper border border-border p-6">
            <div className="flex items-baseline justify-between">
              <div>
                <SectionLabel>Trips per month</SectionLabel>
                <h3 className="font-display text-2xl mt-2">2026 trajectory</h3>
              </div>
              <div className="text-right">
                <div className="font-display text-3xl">464</div>
                <div className="text-xs text-muted-foreground">total this year</div>
              </div>
            </div>
            <div className="mt-6 flex items-end gap-2 h-48">
              {series.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full bg-terracotta/15 rounded-t-md relative overflow-hidden" style={{ height: `${(v / 70) * 100}%` }}>
                    <div className="absolute inset-x-0 bottom-0 bg-terracotta" style={{ height: "60%" }}/>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{months[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-ink text-cream p-6">
            <SectionLabel className="text-cream/70">Top cities</SectionLabel>
            <ol className="mt-4 space-y-3">
              {cities.slice(0, 6).map((c, i) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="font-display text-xl text-mustard w-6">{i + 1}</span>
                  <img src={c.image} alt="" className="size-10 rounded-md object-cover"/>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{c.name}</div>
                    <div className="text-[11px] text-cream/60">{c.country}</div>
                  </div>
                  <div className="font-mono text-xs">{Math.round(c.popularity * 12)}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-paper border border-border overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h3 className="font-display text-2xl">Recent users</h3>
            <button className="text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">Export CSV</button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="text-left px-6 py-3">User</th>
                <th className="text-left px-6 py-3">Email</th>
                <th className="text-left px-6 py-3">Trips</th>
                <th className="text-left px-6 py-3">Status</th>
                <th className="text-right px-6 py-3">Last active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                ["Amelia Hart", "amelia@traveloop.app", 3, "Active", "2 min ago"],
                ["Marco Rivera", "marco@gmail.com", 7, "Active", "1 hr ago"],
                ["Yuki Tanaka", "yuki@kyoto.jp", 2, "Pending", "3 hr ago"],
                ["Sofia Costa", "sofia@porto.pt", 5, "Active", "yesterday"],
                ["Liam O'Brien", "liam@dub.ie", 1, "Inactive", "3 days"],
              ].map((row, i) => (
                <tr key={i} className="hover:bg-cream-grain/40 transition">
                  <td className="px-6 py-3 flex items-center gap-2">
                    <div className="size-7 rounded-full bg-gradient-to-br from-terracotta to-mustard text-cream text-xs grid place-items-center font-display">{(row[0] as string)[0]}</div>
                    <span className="font-medium">{row[0]}</span>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">{row[1]}</td>
                  <td className="px-6 py-3 font-mono">{row[2]}</td>
                  <td className="px-6 py-3"><span className={`text-[10px] px-2 py-0.5 rounded-full font-mono uppercase tracking-widest ${row[3] === "Active" ? "bg-forest/15 text-forest" : row[3] === "Pending" ? "bg-mustard/30 text-ink" : "bg-secondary text-muted-foreground"}`}>{row[3]}</span></td>
                  <td className="px-6 py-3 text-right font-mono text-xs">{row[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
