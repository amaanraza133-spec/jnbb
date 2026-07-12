import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarCheck, Download, ImageOff, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GALLERY } from "@/constants/testIds";
import { CATEGORY_LABELS, api, toAbsoluteUrl } from "@/lib/api";
import { FeedbackControl } from "@/components/FeedbackControl";

const GalleryPage = () => {
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Olan — My Gallery";
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/looks", { params: { saved_only: true } });
      setLooks(data || []);
    } catch (e) {
      toast.error("Failed to load your gallery.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (look) => {
    try {
      await api.delete(`/looks/${look.id}`);
      setLooks((prev) => prev.filter((l) => l.id !== look.id));
      toast.success("Removed from gallery");
    } catch {
      toast.error("Could not remove look");
    }
  };

  const download = (look) => {
    const url = toAbsoluteUrl(look.generated_url);
    const a = document.createElement("a");
    a.href = url;
    a.download = `olan-${look.category}-${look.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const bookLook = (look) => {
    window.sessionStorage.setItem(
      "olan.pendingLook",
      JSON.stringify({
        look_id: look.id,
        category: look.category,
        thumbnail_url: look.generated_url,
      })
    );
    navigate(`/salons?service=${look.category}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Your Gallery</div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">Looks you’ve saved</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Stored privately in your browser session. Download or book them anytime.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/try-on">Create another</Link>
        </Button>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border overflow-hidden">
              <AspectRatio ratio={4 / 5} className="olan-loading-shimmer" />
              <div className="p-3 h-12 olan-loading-shimmer" />
            </div>
          ))}
        </div>
      ) : looks.length === 0 ? (
        <div className="mt-16 text-center rounded-2xl border border-dashed border-border bg-card/60 p-10 max-w-lg mx-auto">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-secondary">
            <ImageOff className="h-5 w-5" />
          </div>
          <div className="mt-4 font-display text-xl font-semibold">Your looks live here</div>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate a look in the Try-On Studio and save it to build your gallery.
          </p>
          <div className="mt-4">
            <Button asChild data-testid={GALLERY.emptyCta}>
              <Link to="/try-on">Go to Try-On</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div
          data-testid={GALLERY.grid}
          className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {looks.map((look) => (
            <div
              key={look.id}
              data-testid={GALLERY.card}
              className="group rounded-2xl overflow-hidden border border-border bg-card"
            >
              <AspectRatio ratio={4 / 5}>
                <img
                  src={toAbsoluteUrl(look.generated_url)}
                  alt={look.preset_name || "Saved look"}
                  className="h-full w-full object-cover"
                />
              </AspectRatio>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-sm truncate">
                    {look.preset_name || "Custom look"}
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {CATEGORY_LABELS[look.category] || look.category}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center gap-1">
                  <Button size="sm" onClick={() => bookLook(look)} data-testid={GALLERY.cardBook}>
                    <CalendarCheck className="h-3.5 w-3.5 mr-1.5" /> Book
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => download(look)} data-testid={GALLERY.cardDownload}>
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(look)} data-testid={GALLERY.cardDelete}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="mt-2 pt-2 border-t border-border">
                  <FeedbackControl lookId={look.id} compact />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
