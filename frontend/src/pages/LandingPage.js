import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarCheck, Sparkles, Upload, Wand2, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { HOME } from "@/constants/testIds";
import { api } from "@/lib/api";
import { toast } from "sonner";

const FEATURED_LOOKS = [
  {
    label: "Red Bleach",
    category: "Hair Color",
    src: "https://images.unsplash.com/photo-1560869713-7d0954430a44?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Full Beard",
    category: "Beard",
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Coffin Matte Burgundy",
    category: "Nail Polish",
    src: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Smokey Eye",
    category: "Makeup",
    src: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=900&auto=format&fit=crop&q=80",
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const doUpload = useCallback(
    async (file) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.error("Please choose an image file.");
        return;
      }
      setUploading(true);
      try {
        const form = new FormData();
        form.append("file", file);
        const { data } = await api.post("/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        window.sessionStorage.setItem("olan.currentPhoto", JSON.stringify(data));
        navigate("/try-on");
      } catch (e) {
        console.error(e);
        toast.error(e?.response?.data?.detail || "Upload failed.");
      } finally {
        setUploading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    document.title = "Olan — Try any look. Book with confidence.";
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-8 grid gap-10 lg:grid-cols-2 items-center">
          <div className="olan-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--olan-teal))]" />
              Powered by Nano Banana AI · No login needed
            </div>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-display font-semibold tracking-[-0.02em] leading-[1.05]">
              Try the look.
              <br />
              <span className="text-[hsl(var(--olan-teal))]">Book the chair.</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl">
              Upload a selfie and see yourself with any hair color, hairstyle, beard, nail
              design or makeup look — photorealistically. Then book at a partner salon in one
              tap.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                data-testid={HOME.heroUploadButton}
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploading ? "Uploading…" : "Upload a photo"}
              </Button>
              <Button asChild size="lg" variant="outline" data-testid={HOME.heroExploreSalonsButton}>
                <Link to="/salons">
                  Explore salons <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                data-testid={HOME.heroFileInput}
                onChange={(e) => doUpload(e.target.files?.[0])}
              />
            </div>

            <div className="mt-6 text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
              <span>• No login</span>
              <span>• Photos stay in your session</span>
              <span>• Delete anytime</span>
            </div>
          </div>

          {/* Editorial bento */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {FEATURED_LOOKS.map((look, i) => (
              <div
                key={look.label}
                className={
                  i === 0
                    ? "col-span-2 row-span-2 rounded-2xl overflow-hidden border border-border bg-card"
                    : "col-span-1 rounded-2xl overflow-hidden border border-border bg-card"
                }
              >
                <AspectRatio ratio={i === 0 ? 4 / 5 : 1}>
                  <img
                    src={look.src}
                    alt={look.label}
                    className="h-full w-full object-cover"
                  />
                </AspectRatio>
                <div className="p-3">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">
                    {look.category}
                  </div>
                  <div className="text-sm font-medium">{look.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">How it works</div>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
            Three steps between you and your next look
          </h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: <ImagePlus className="h-5 w-5" />,
              title: "Upload your photo",
              text: "A well-lit portrait or hand shot. Your photo stays private in your session.",
            },
            {
              icon: <Wand2 className="h-5 w-5" />,
              title: "Pick a style",
              text: "Choose from hair color, hairstyles, nails, beard styles or makeup looks.",
            },
            {
              icon: <CalendarCheck className="h-5 w-5" />,
              title: "Generate & Book",
              text: "See yourself in the new look, then book it at a partner salon in one tap.",
            },
          ].map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="h-9 w-9 rounded-lg bg-secondary grid place-items-center text-foreground">
                {s.icon}
              </div>
              <div className="mt-4 font-display text-lg font-semibold">{s.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl border border-border bg-[hsl(var(--olan-ink))] text-[hsl(var(--olan-paper))] p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-widest text-[hsl(var(--olan-paper))]/70">
              Ready when you are
            </div>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Try your next look now.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary" data-testid={HOME.ctaTryOnLink}>
              <Link to="/try-on">
                Open the Try-On Studio <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <Link to="/salons">Browse salons</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
