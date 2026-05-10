import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { SectionLabel } from "@/components/Bits";
import { Search, Plus, Star, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

interface Activity {
  id: string;
  name: string;
  city_name: string;
  type: "Sightseeing" | "Food" | "Adventure" | "Culture" | "Nature";
  duration: string;
  estimated_cost: number;
  rating: number;
  description: string;
  image: string;
  city_country: string;
}

export const Route = createFileRoute("/activities")({ component: ActivitiesPage });

const types = ["All", "Sightseeing", "Food", "Adventure", "Culture", "Nature"] as const;

function ActivitiesPage() {
  const [type, setType] = useState<typeof types[number]>("All");
  const [q, setQ] = useState("");
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchActivities = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const params = new URLSearchParams();
      if (q) params.append("search", q);
      if (type !== "All") params.append("type", type);
      
      const response = await apiRequest(`/activities/search?${params.toString()}`);
      if (response.success) {
        setActivities(response.data || []);
      } else {
        setError(response.error || "Failed to fetch activities");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [q, type]);

  return (
    <AppShell>
      <div className="px-5 lg:px-10 py-10 max-w-7xl mx-auto">
        <div className="mb-8">
          <SectionLabel>Things to do</SectionLabel>
          <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">Activities, <em className="text-terracotta">curated</em>.</h1>
          <p className="mt-2 text-foreground/70">Sightseeing, food tours, hikes — pick what stirs you.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <div className="flex-1 min-w-[260px] flex items-center gap-2 px-4 py-3 rounded-md border border-border bg-paper">
            <Search className="size-4 text-muted-foreground"/>
            <input 
              value={q} 
              onChange={(e) => setQ(e.target.value)} 
              placeholder="Search activities…" 
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {types.map((t) => (
              <button 
                key={t} 
                onClick={() => setType(t)} 
                className={`text-xs uppercase tracking-widest px-3 py-1.5 rounded-full border transition ${
                  type === t ? "bg-ink text-cream border-ink" : "bg-paper border-border hover:border-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-sm text-muted-foreground">Loading activities...</div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activities.map((a) => (
              <article key={a.id} className="rounded-2xl overflow-hidden bg-paper border border-border hover:shadow-elevated transition group">
                <div className="relative aspect-video overflow-hidden">
                  <img src={a.image} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-700"/>
                  <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-widest bg-cream text-ink px-2 py-1 rounded-full">{a.type}</span>
                  <span className="absolute top-3 right-3 text-[10px] font-mono uppercase tracking-widest bg-ink text-cream px-2 py-1 rounded-full">{a.city_name}</span>
                </div>
                <div className="p-5">
                  <div className="font-display text-2xl">{a.name}</div>
                  <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{a.description}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Clock className="size-3.5"/>{a.duration}</span>
                      <span className="inline-flex items-center gap-1 text-mustard"><Star className="size-3.5 fill-current"/>{a.rating}</span>
                    </div>
                    <div className="font-display text-xl">{a.estimated_cost === 0 ? "Free" : `$${a.estimated_cost}`}</div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm px-3 py-2 rounded-md bg-ink text-cream hover:bg-forest"><Plus className="size-4"/>Add to trip</button>
                    <button className="px-3 py-2 rounded-md border border-border bg-paper hover:border-ink text-xs">Save</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
