import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarCheck, CheckCircle2, ChevronLeft, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BOOKING } from "@/constants/testIds";
import { CATEGORY_LABELS, api, toAbsoluteUrl } from "@/lib/api";

const TIME_SLOTS = [
  "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00",
  "17:00", "18:00", "19:00",
];

const todayIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

const BookPage = () => {
  const { salonId } = useParams();
  const navigate = useNavigate();
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  const pendingLook = useMemo(() => {
    try {
      const raw = window.sessionStorage.getItem("olan.pendingLook");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [form, setForm] = useState({
    service_name: "",
    customer_name: "",
    customer_phone: "",
    date: todayIso(),
    time: "11:00",
    notes: "",
  });

  useEffect(() => {
    api
      .get(`/salons/${salonId}`)
      .then(({ data }) => {
        setSalon(data);
        // Prefill service based on pending look
        if (pendingLook?.category) {
          const matching = (data.services || []).find((s) => s.category === pendingLook.category);
          if (matching) setForm((f) => ({ ...f, service_name: matching.name }));
        } else if ((data.services || []).length > 0) {
          setForm((f) => ({ ...f, service_name: data.services[0].name }));
        }
      })
      .catch(() => toast.error("Salon not found"))
      .finally(() => setLoading(false));
  }, [salonId, pendingLook]);

  const chosenService = useMemo(() => {
    return (salon?.services || []).find((s) => s.name === form.service_name);
  }, [salon, form.service_name]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.customer_name.trim() || !form.customer_phone.trim() || !form.service_name || !form.date || !form.time) {
      toast.error("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", {
        salon_id: salonId,
        service_name: form.service_name,
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        date: form.date,
        time: form.time,
        notes: form.notes.trim() || null,
        look_id: pendingLook?.look_id || null,
      });
      window.sessionStorage.removeItem("olan.pendingLook");
      setSuccess(data);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto p-8">Loading…</div>;
  }
  if (!salon) {
    return <div className="max-w-6xl mx-auto p-8">Salon not found.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button asChild variant="ghost" className="mb-2">
        <Link to={`/salons/${salonId}`}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to salon
        </Link>
      </Button>

      {success ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[hsl(var(--olan-teal))] text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="mt-4 font-display text-2xl font-semibold">Booking requested</div>
            <p className="mt-2 text-muted-foreground text-sm max-w-md mx-auto">
              We’ve sent your request to <b>{success.salon_name}</b>. Reference:
              <span className="ml-1 font-mono text-foreground">{success.id.slice(0, 8)}</span>
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Button asChild variant="outline">
                <Link to="/bookings">My bookings</Link>
              </Button>
              <Button asChild>
                <Link to="/try-on">Try another look</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Book at</div>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">{salon.name}</h1>
              <p className="mt-1 text-muted-foreground text-sm">{salon.address} • {salon.city}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="service">Service</Label>
                <Select
                  value={form.service_name}
                  onValueChange={(v) => setForm((f) => ({ ...f, service_name: v }))}
                >
                  <SelectTrigger id="service" data-testid={BOOKING.serviceSelect}>
                    <SelectValue placeholder="Choose a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {(salon.services || []).map((s) => (
                      <SelectItem key={s.name} value={s.name}>
                        {s.name} — ${s.price} • {s.duration_min} min
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  data-testid={BOOKING.dateInput}
                />
              </div>

              <div>
                <Label htmlFor="time">Time</Label>
                <Select value={form.time} onValueChange={(v) => setForm((f) => ({ ...f, time: v }))}>
                  <SelectTrigger id="time" data-testid={BOOKING.timeSelect}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  value={form.customer_name}
                  onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                  placeholder="Full name"
                  data-testid={BOOKING.nameInput}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.customer_phone}
                  onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
                  placeholder="e.g. +1 555 012 3456"
                  data-testid={BOOKING.phoneInput}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="notes">Notes for the stylist (optional)</Label>
                <Textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="e.g. hair texture, sensitivities, references, allergies, timing preferences…"
                  data-testid={BOOKING.notesInput}
                />
              </div>
            </div>

            <Button type="submit" size="lg" disabled={submitting} data-testid={BOOKING.submit}>
              {submitting ? "Sending…" : (
                <>
                  <CalendarCheck className="h-4 w-4 mr-2" /> Confirm booking
                </>
              )}
            </Button>
          </form>

          <aside>
            <div className="lg:sticky lg:top-24 space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="font-display text-lg font-semibold">Booking summary</div>
                  <div className="mt-3 text-sm space-y-1">
                    <div><span className="text-muted-foreground">Salon:</span> {salon.name}</div>
                    {chosenService && (
                      <>
                        <div><span className="text-muted-foreground">Service:</span> {chosenService.name}</div>
                        <div><span className="text-muted-foreground">Duration:</span> {chosenService.duration_min} min</div>
                        <div><span className="text-muted-foreground">Price:</span> ${chosenService.price}</div>
                      </>
                    )}
                    <div><span className="text-muted-foreground">When:</span> {form.date} · {form.time}</div>
                  </div>
                </CardContent>
              </Card>

              {pendingLook && (
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Wand2 className="h-4 w-4 text-[hsl(var(--olan-teal))]" />
                      <div className="text-sm font-medium">Look reference</div>
                    </div>
                    <div className="mt-3 rounded-xl overflow-hidden border border-border">
                      <AspectRatio ratio={4 / 5}>
                        <img src={toAbsoluteUrl(pendingLook.thumbnail_url)} alt="Look reference" className="h-full w-full object-cover" />
                      </AspectRatio>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {CATEGORY_LABELS[pendingLook.category] || pendingLook.category} — attached to this booking
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default BookPage;
