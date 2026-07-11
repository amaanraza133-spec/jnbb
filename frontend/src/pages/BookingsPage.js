import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarX, Clock } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Card, CardContent } from "@/components/ui/card";
import { BOOKING } from "@/constants/testIds";
import { api, toAbsoluteUrl } from "@/lib/api";

const statusColor = {
  pending: "bg-[hsl(var(--olan-gold))]/15 text-[hsl(var(--olan-gold))]",
  cancelled: "bg-destructive/15 text-destructive",
  confirmed: "bg-[hsl(var(--olan-teal))]/15 text-[hsl(var(--olan-teal))]",
};

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Olan — My Bookings";
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/bookings");
      setBookings(data || []);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (b) => {
    try {
      await api.delete(`/bookings/${b.id}`);
      setBookings((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: "cancelled" } : x)));
      toast.success("Booking cancelled");
    } catch {
      toast.error("Failed to cancel booking");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Your Bookings</div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">Upcoming appointments</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tracked for this browser session.</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/salons">Book new</Link>
        </Button>
      </div>

      {loading ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl olan-loading-shimmer" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-16 text-center rounded-2xl border border-dashed border-border bg-card/60 p-10 max-w-lg mx-auto">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-secondary">
            <Clock className="h-5 w-5" />
          </div>
          <div className="mt-4 font-display text-xl font-semibold">No bookings yet</div>
          <p className="mt-1 text-sm text-muted-foreground">Try a look, then book at a partner salon.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild>
              <Link to="/try-on">Open Try-On</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/salons">Browse salons</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {bookings.map((b) => (
            <Card key={b.id} data-testid={BOOKING.listRow}>
              <CardContent className="p-4 flex items-center gap-4 flex-wrap">
                {b.look_thumbnail_url && (
                  <div className="h-16 w-16 rounded-lg overflow-hidden border border-border shrink-0">
                    <AspectRatio ratio={1}>
                      <img src={toAbsoluteUrl(b.look_thumbnail_url)} alt="Look" className="h-full w-full object-cover" />
                    </AspectRatio>
                  </div>
                )}
                <div className="flex-1 min-w-[220px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-display text-lg font-semibold">{b.salon_name}</div>
                    <Badge className={`${statusColor[b.status] || ""} border-transparent`}>{b.status}</Badge>
                  </div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {b.service_name} · {b.date} at {b.time}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Booked as {b.customer_name} • {b.customer_phone}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/salons/${b.salon_id}`}>View salon</Link>
                  </Button>
                  {b.status !== "cancelled" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => cancel(b)}
                      data-testid={BOOKING.cancelButton}
                    >
                      <CalendarX className="h-3.5 w-3.5 mr-1.5" /> Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingsPage;
