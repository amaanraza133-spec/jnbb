import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarCheck, Clock, MapPin, Phone, Star } from "lucide-react";
import { toast } from "sonner";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SALON } from "@/constants/testIds";
import { CATEGORY_LABELS, api } from "@/lib/api";

const SalonDetailPage = () => {
  const { salonId } = useParams();
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/salons/${salonId}`)
      .then(({ data }) => setSalon(data))
      .catch(() => toast.error("Salon not found"))
      .finally(() => setLoading(false));
  }, [salonId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-2xl olan-loading-shimmer aspect-[16/6]" />
      </div>
    );
  }
  if (!salon) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="font-display text-xl">Salon not found.</div>
        <Button asChild className="mt-4">
          <Link to="/salons">Back to salons</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr,340px]">
        <div>
          <div className="rounded-2xl overflow-hidden border border-border bg-card">
            <AspectRatio ratio={16 / 8}>
              <img src={salon.cover_url} alt={salon.name} className="h-full w-full object-cover" />
            </AspectRatio>
          </div>

          <div className="mt-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{salon.city}</div>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">{salon.name}</h1>
                {salon.tagline && <p className="mt-1 text-muted-foreground">{salon.tagline}</p>}
              </div>
              <div className="flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-[hsl(var(--olan-gold))] text-[hsl(var(--olan-gold))]" />
                <span className="font-medium">{salon.rating?.toFixed(1)}</span>
                <span className="text-muted-foreground">({salon.reviews_count} reviews)</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {salon.address}</span>
              {salon.phone && (
                <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {salon.phone}</span>
              )}
            </div>

            {salon.description && (
              <p className="mt-6 text-[15px] leading-7 text-foreground/90">{salon.description}</p>
            )}
          </div>

          {/* Services */}
          <div className="mt-8">
            <h2 className="font-display text-xl font-semibold">Services</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {(salon.services || []).map((s) => (
                <Card key={s.name}>
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {CATEGORY_LABELS[s.category] || s.category} • {s.duration_min} min
                      </div>
                    </div>
                    <div className="font-display text-lg">${s.price}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Gallery */}
          {(salon.gallery || []).length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-semibold">Gallery</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {salon.gallery.map((g, i) => (
                  <div key={i} className="rounded-xl overflow-hidden border border-border bg-card">
                    <AspectRatio ratio={4 / 3}>
                      <img src={g} alt="Salon gallery" className="h-full w-full object-cover" />
                    </AspectRatio>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right sticky booking card */}
        <div>
          <div className="lg:sticky lg:top-24">
            <Card>
              <CardContent className="p-5">
                <div className="font-display text-xl font-semibold">Book at {salon.name}</div>
                <p className="text-sm text-muted-foreground mt-1">
                  Reserve a chair for your next look.
                </p>
                <Button asChild size="lg" className="mt-4 w-full" data-testid={SALON.detailBookButton}>
                  <Link to={`/book/${salon.id}`}>
                    <CalendarCheck className="h-4 w-4 mr-2" /> Book appointment
                  </Link>
                </Button>
                <div className="mt-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1 mb-2"><Clock className="h-3.5 w-3.5" /> Opening hours</div>
                  <ul className="grid grid-cols-2 gap-y-1">
                    {Object.entries(salon.hours || {}).map(([day, h]) => (
                      <li key={day} className="capitalize">{day}: <span className="text-foreground">{h}</span></li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(salon.services || []).slice(0, 4).map((s) => (
                    <Badge key={s.name} variant="secondary" className="font-normal">{s.name}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalonDetailPage;
