import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { SalonCard } from "@/components/SalonCard";
import { SALON } from "@/constants/testIds";
import { CATEGORIES, api } from "@/lib/api";

const SalonsPage = () => {
  const [params, setParams] = useSearchParams();
  const initialService = params.get("service") || "";
  const [salons, setSalons] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [service, setService] = useState(initialService);

  useEffect(() => {
    document.title = "Olan — Salons";
  }, []);

  useEffect(() => {
    api.get("/salons/cities").then(({ data }) => setCities(data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get("/salons", {
        params: {
          search: search || undefined,
          city: city || undefined,
          service_category: service || undefined,
        },
      })
      .then(({ data }) => setSalons(data || []))
      .catch(() => toast.error("Failed to load salons"))
      .finally(() => setLoading(false));
  }, [search, city, service]);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (service) next.set("service", service);
    else next.delete("service");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service]);

  const results = useMemo(() => salons, [salons]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Salons</div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">Partner salons near you</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover independent studios offering the exact look you tried on.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr,220px,220px] mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, city or vibe…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid={SALON.searchInput}
          />
        </div>
        <Select value={city || "any"} onValueChange={(v) => setCity(v === "any" ? "" : v)}>
          <SelectTrigger data-testid={SALON.cityFilter}>
            <SelectValue placeholder="Any city" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any city</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={service || "any"} onValueChange={(v) => setService(v === "any" ? "" : v)}>
          <SelectTrigger data-testid={SALON.categoryFilter}>
            <SelectValue placeholder="Any service" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any service</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border overflow-hidden bg-card">
              <AspectRatio ratio={16 / 10} className="olan-loading-shimmer" />
              <div className="p-4 space-y-2">
                <div className="h-4 olan-loading-shimmer rounded" />
                <div className="h-3 w-2/3 olan-loading-shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border border-dashed border-border bg-card/60">
          <div className="font-display text-xl font-semibold">No matching salons</div>
          <p className="text-sm text-muted-foreground mt-1">Try clearing filters or a broader search.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => (
            <SalonCard key={s.id} salon={s} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SalonsPage;
