import { useEffect, useMemo, useRef, useState } from "react";
import { LogOut, Plus, Save, ShieldCheck, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN } from "@/constants/testIds";
import { API_BASE, CATEGORIES, api, toAbsoluteUrl } from "@/lib/api";

const ADMIN_KEY = "olan.admin.passcode";

const LoginGate = ({ onOk }) => {
  const [passcode, setPasscode] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      window.sessionStorage.setItem(ADMIN_KEY, passcode);
      await api.post("/admin/verify");
      toast.success("Admin unlocked");
      onOk();
    } catch {
      window.sessionStorage.removeItem(ADMIN_KEY);
      toast.error("Invalid passcode");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20 px-4">
      <Card>
        <CardContent className="p-6">
          <div className="h-10 w-10 grid place-items-center rounded-lg bg-secondary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="mt-4 font-display text-2xl font-semibold">Admin access</div>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your admin passcode to manage styles and salons.
          </p>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <Label htmlFor="passcode">Passcode</Label>
            <Input
              id="passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="e.g. olan-admin"
              data-testid={ADMIN.passcodeInput}
              autoFocus
            />
            <Button type="submit" className="w-full" disabled={busy || !passcode} data-testid={ADMIN.loginButton}>
              {busy ? "Verifying…" : "Unlock admin"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Default (dev): <code>olan-admin</code> — change via <code>ADMIN_PASSCODE</code> in backend .env.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

const PresetForm = ({ onCreated }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    category: "hair_color",
    name: "",
    description: "",
    thumbnail_url: "",
    badge: "",
  });

  const uploadReference = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/admin/upload-image", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((f) => ({ ...f, thumbnail_url: data.url }));
      toast.success("Reference image uploaded");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Style name is required");
    if (!form.thumbnail_url) return toast.error("Upload a reference image (used as thumbnail + AI reference)");
    try {
      const payload = {
        category: form.category,
        name: form.name.trim(),
        description: form.description.trim() || null,
        thumbnail_url: form.thumbnail_url,
        reference_url: form.thumbnail_url,
        badge: form.badge || null,
      };
      const { data } = await api.post("/admin/presets", payload);
      toast.success(`Added “${data.name}”`);
      setForm({ category: form.category, name: "", description: "", thumbnail_url: "", badge: "" });
      onCreated?.(data);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to add preset");
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="font-display text-lg font-semibold">Add a new style</div>
        <p className="text-sm text-muted-foreground mt-0.5">
          Upload one photo of the style. A short description makes the AI even more accurate.
        </p>
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2" data-testid={ADMIN.presetForm}>
          <div>
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
              <SelectTrigger data-testid={ADMIN.presetCategorySelect}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Style name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Icy Platinum Balayage"
              data-testid={ADMIN.presetNameInput}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Description (optional but improves accuracy)</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the style in detail (color, texture, shape). The AI uses this to guide the transformation."
              data-testid={ADMIN.presetDescriptionInput}
            />
          </div>
          <div>
            <Label>Badge (optional)</Label>
            <Select value={form.badge || "none"} onValueChange={(v) => setForm((f) => ({ ...f, badge: v === "none" ? "" : v }))}>
              <SelectTrigger>
                <SelectValue placeholder="No badge" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No badge</SelectItem>
                <SelectItem value="Trending">Trending</SelectItem>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Pro">Pro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Reference image *</Label>
            <div className="mt-1 flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                data-testid={ADMIN.presetThumbInput}
                onChange={(e) => uploadReference(e.target.files?.[0])}
              />
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                <Upload className="h-4 w-4 mr-2" />
                {uploading ? "Uploading…" : form.thumbnail_url ? "Replace image" : "Upload image"}
              </Button>
              {form.thumbnail_url && (
                <div className="h-14 w-14 rounded-lg overflow-hidden border border-border">
                  <AspectRatio ratio={1}>
                    <img src={toAbsoluteUrl(form.thumbnail_url)} alt="reference" className="h-full w-full object-cover" />
                  </AspectRatio>
                </div>
              )}
            </div>
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <Button type="submit" data-testid={ADMIN.presetSubmit}>
              <Save className="h-4 w-4 mr-2" /> Save style
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

const PresetsAdmin = () => {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    try {
      const { data } = await api.get("/admin/presets");
      setItems(data || []);
    } catch {
      toast.error("Failed to load presets");
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.category === filter);
  }, [items, filter]);

  const remove = async (p) => {
    if (!window.confirm(`Delete preset “${p.name}”?`)) return;
    try {
      await api.delete(`/admin/presets/${p.id}`);
      setItems((prev) => prev.filter((x) => x.id !== p.id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-6">
      <PresetForm onCreated={(p) => setItems((prev) => [p, ...prev])} />

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="font-display text-lg font-semibold">All styles ({items.length})</div>
              <p className="text-sm text-muted-foreground">Presets shown to users in the Try-On Studio.</p>
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((p) => (
              <div key={p.id} className="rounded-xl overflow-hidden border border-border bg-card">
                <AspectRatio ratio={4 / 5}>
                  <img src={toAbsoluteUrl(p.thumbnail_url)} alt={p.name} className="h-full w-full object-cover" />
                </AspectRatio>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm truncate">{p.name}</div>
                    {p.badge && <Badge variant="secondary" className="text-[10px]">{p.badge}</Badge>}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 uppercase tracking-wide">
                    {p.category.replace("_", " ")}
                  </div>
                  {p.description && (
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                  )}
                  <div className="mt-2 flex justify-end">
                    <Button size="sm" variant="ghost" onClick={() => remove(p)} data-testid={ADMIN.presetDeleteButton}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const SalonForm = ({ onCreated }) => {
  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    tagline: "",
    description: "",
    phone: "",
    email: "",
    cover_url: "",
    rating: 4.7,
  });
  const [cover, setCover] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const uploadCover = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/admin/upload-image", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((f) => ({ ...f, cover_url: data.url }));
      setCover(data.url);
      toast.success("Cover uploaded");
    } catch (e) {
      toast.error("Cover upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim() || !form.address.trim() || !form.cover_url) {
      return toast.error("Please fill name, city, address, cover");
    }
    const payload = {
      ...form,
      rating: Number(form.rating) || 4.7,
      reviews_count: 0,
      hours: {
        mon: "09:00 - 19:00", tue: "09:00 - 19:00", wed: "09:00 - 19:00",
        thu: "09:00 - 20:00", fri: "09:00 - 21:00", sat: "10:00 - 20:00", sun: "10:00 - 17:00",
      },
      services: [
        { name: "Hair Color / Bleach", category: "hair_color", price: 90, duration_min: 120 },
        { name: "Haircut & Style", category: "hairstyle", price: 55, duration_min: 60 },
        { name: "Nail Polish & Manicure", category: "nail_polish", price: 40, duration_min: 45 },
        { name: "Beard Trim & Shape", category: "beard", price: 25, duration_min: 30 },
        { name: "Makeup Session", category: "makeup", price: 75, duration_min: 60 },
      ],
    };
    try {
      const { data } = await api.post("/admin/salons", payload);
      toast.success(`Salon “${data.name}” added`);
      setForm({ name: "", city: "", address: "", tagline: "", description: "", phone: "", email: "", cover_url: "", rating: 4.7 });
      setCover(null);
      onCreated?.(data);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to add salon");
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="font-display text-lg font-semibold">Add a partner salon</div>
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2" data-testid={ADMIN.salonForm}>
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} data-testid={ADMIN.salonNameInput} />
          </div>
          <div>
            <Label>City</Label>
            <Input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} data-testid={ADMIN.salonCityInput} />
          </div>
          <div className="sm:col-span-2">
            <Label>Address</Label>
            <Input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div>
            <Label>Rating</Label>
            <Input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <Label>Tagline</Label>
            <Input value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <Label>Cover image *</Label>
            <div className="mt-1 flex items-center gap-2">
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => uploadCover(e.target.files?.[0])} />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                <Upload className="h-4 w-4 mr-2" /> {uploading ? "Uploading…" : form.cover_url ? "Replace" : "Upload cover"}
              </Button>
              {form.cover_url && (
                <div className="h-14 w-24 rounded-lg overflow-hidden border border-border">
                  <AspectRatio ratio={16 / 10}>
                    <img src={toAbsoluteUrl(form.cover_url)} alt="cover" className="h-full w-full object-cover" />
                  </AspectRatio>
                </div>
              )}
            </div>
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <Button type="submit" data-testid={ADMIN.salonSubmit}>
              <Plus className="h-4 w-4 mr-2" /> Add salon
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

const SalonsAdmin = () => {
  const [items, setItems] = useState([]);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/salons");
      setItems(data || []);
    } catch {
      toast.error("Failed to load salons");
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (s) => {
    if (!window.confirm(`Delete salon “${s.name}”?`)) return;
    try {
      await api.delete(`/admin/salons/${s.id}`);
      setItems((prev) => prev.filter((x) => x.id !== s.id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete salon");
    }
  };

  return (
    <div className="space-y-6">
      <SalonForm onCreated={(s) => setItems((prev) => [s, ...prev])} />
      <Card>
        <CardContent className="p-5">
          <div className="font-display text-lg font-semibold">All salons ({items.length})</div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <div key={s.id} className="rounded-xl overflow-hidden border border-border bg-card">
                <AspectRatio ratio={16 / 10}>
                  <img src={toAbsoluteUrl(s.cover_url)} alt={s.name} className="h-full w-full object-cover" />
                </AspectRatio>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.city}</div>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => remove(s)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const AdminPage = () => {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("presets");

  useEffect(() => {
    document.title = "Olan — Admin";
    const pass = window.sessionStorage.getItem(ADMIN_KEY);
    if (!pass) return;
    // Attempt silent verify
    api.post("/admin/verify")
      .then(() => setAuthed(true))
      .catch(() => window.sessionStorage.removeItem(ADMIN_KEY));
  }, []);

  if (!authed) return <LoginGate onOk={() => setAuthed(true)} />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Admin</div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">Manage your marketplace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add new styles instantly (photo + optional description) and manage partner salons.
          </p>
        </div>
        <Button
          variant="outline"
          data-testid={ADMIN.logoutButton}
          onClick={() => {
            window.sessionStorage.removeItem(ADMIN_KEY);
            setAuthed(false);
          }}
        >
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <TabsList>
          <TabsTrigger value="presets" data-testid={ADMIN.tabPresets}>Style Presets</TabsTrigger>
          <TabsTrigger value="salons" data-testid={ADMIN.tabSalons}>Salons</TabsTrigger>
        </TabsList>
        <TabsContent value="presets" className="mt-4">
          <PresetsAdmin />
        </TabsContent>
        <TabsContent value="salons" className="mt-4">
          <SalonsAdmin />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPage;
