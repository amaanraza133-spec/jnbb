import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bookmark, CalendarCheck, ChevronDown, Download, RefreshCw, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { PhotoUploader } from "@/components/PhotoUploader";
import { PresetTile } from "@/components/PresetTile";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { GenerationLoader } from "@/components/GenerationLoader";
import { FeedbackControl } from "@/components/FeedbackControl";
import { TRYON } from "@/constants/testIds";
import { API_BASE, CATEGORIES, api, toAbsoluteUrl } from "@/lib/api";

const TryOnPage = () => {
  const navigate = useNavigate();

  const [photo, setPhoto] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem("olan.currentPhoto");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [presetsByCategory, setPresetsByCategory] = useState({});
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [look, setLook] = useState(null);

  useEffect(() => {
    document.title = "Olan — Try-On Studio";
  }, []);

  // Persist photo
  useEffect(() => {
    if (photo) {
      window.sessionStorage.setItem("olan.currentPhoto", JSON.stringify(photo));
    } else {
      window.sessionStorage.removeItem("olan.currentPhoto");
    }
  }, [photo]);

  // Fetch presets when category changes
  useEffect(() => {
    if (presetsByCategory[category]) return;
    api
      .get(`/styles/${category}`)
      .then(({ data }) => setPresetsByCategory((p) => ({ ...p, [category]: data })))
      .catch(() => toast.error("Failed to load styles"));
  }, [category, presetsByCategory]);

  const currentPresets = presetsByCategory[category] || [];

  const canGenerate = useMemo(() => {
    return !!photo && !generating && (!!selectedPresetId || !!customPrompt.trim());
  }, [photo, generating, selectedPresetId, customPrompt]);

  const generate = useCallback(async () => {
    if (!photo) return;
    setGenerating(true);
    setLook(null);
    try {
      const { data } = await api.post("/generate", {
        photo_id: photo.id,
        category,
        preset_id: selectedPresetId,
        custom_prompt: customPrompt.trim() || null,
      });
      setLook(data);
      toast.success("Look generated!");
    } catch (e) {
      console.error(e);
      const detail = e?.response?.data?.detail || "Generation failed. Please try again.";
      toast.error(String(detail).slice(0, 260));
    } finally {
      setGenerating(false);
    }
  }, [photo, category, selectedPresetId, customPrompt]);

  const saveLook = useCallback(async () => {
    if (!look) return;
    try {
      await api.post(`/looks/${look.id}/save`);
      setLook({ ...look, saved: true });
      toast.success("Saved to your Gallery");
    } catch (e) {
      toast.error("Could not save look");
    }
  }, [look]);

  const downloadLook = useCallback(() => {
    if (!look) return;
    const url = toAbsoluteUrl(look.generated_url);
    const a = document.createElement("a");
    a.href = url;
    a.download = `olan-${look.category}-${look.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [look]);

  const bookThisLook = useCallback(() => {
    if (!look) return;
    // Persist look ref for booking flow.
    window.sessionStorage.setItem(
      "olan.pendingLook",
      JSON.stringify({
        look_id: look.id,
        category: look.category,
        thumbnail_url: look.generated_url,
      })
    );
    navigate(`/salons?service=${look.category}`);
  }, [look, navigate]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Try-On Studio</div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold">
          Design your look
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a photo, pick a style, and see your next look in seconds.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px,1fr] xl:grid-cols-[460px,1fr]">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-4">
          <PhotoUploader
            photo={photo}
            onUploaded={(p) => {
              setPhoto(p);
              setLook(null);
            }}
            onCleared={() => {
              setPhoto(null);
              setLook(null);
            }}
          />

          <AnimatePresence mode="wait">
            {generating ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <GenerationLoader />
              </motion.div>
            ) : look ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-3"
              >
                <BeforeAfterSlider
                  beforeUrl={photo?.url}
                  afterUrl={look.generated_url}
                  beforeAlt="Your original photo"
                  afterAlt={`Generated look: ${look.preset_name || "custom"}`}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={look.saved ? "outline" : "default"}
                    onClick={saveLook}
                    data-testid={TRYON.saveButton}
                    disabled={look.saved}
                  >
                    <Bookmark className="h-4 w-4 mr-1.5" />
                    {look.saved ? "Saved" : "Save to Gallery"}
                  </Button>
                  <Button variant="outline" onClick={downloadLook} data-testid={TRYON.downloadButton}>
                    <Download className="h-4 w-4 mr-1.5" /> Download
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={bookThisLook}
                    className="bg-[hsl(var(--olan-teal))] text-white hover:bg-[hsl(var(--olan-teal))]/90"
                    data-testid={TRYON.bookButton}
                  >
                    <CalendarCheck className="h-4 w-4 mr-1.5" /> Book this look
                  </Button>
                </div>
                {look.preset_name && (
                  <div className="text-xs text-muted-foreground">
                    Style: <span className="font-medium text-foreground">{look.preset_name}</span>
                  </div>
                )}

                <div className="rounded-xl border border-border bg-card/60 p-3 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-xs text-muted-foreground max-w-[220px]">
                    <div className="font-medium text-foreground">Help train the AI</div>
                    Tell us what worked or didn&apos;t. It shapes future results.
                  </div>
                  <FeedbackControl lookId={look.id} />
                </div>
              </motion.div>
            ) : photo ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 p-6 text-sm text-muted-foreground text-center">
                Pick a style on the right and press Generate.
              </div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-4">
          <Tabs value={category} onValueChange={setCategory} data-testid={TRYON.categoryTabs}>
            <TabsList className="flex flex-wrap gap-1 rounded-full p-1 h-auto bg-secondary">
              {CATEGORIES.map((c) => (
                <TabsTrigger
                  key={c.id}
                  value={c.id}
                  className="rounded-full px-3.5 py-1.5 text-sm data-[state=active]:bg-background"
                  data-testid={`tryon-tab-${c.id}`}
                >
                  {c.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {currentPresets.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border overflow-hidden">
                  <AspectRatio ratio={4 / 5} className="olan-loading-shimmer" />
                  <div className="p-3 h-12 olan-loading-shimmer" />
                </div>
              ))}
            </div>
          ) : (
            <div
              data-testid={TRYON.presetGrid}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
            >
              {currentPresets.map((p) => (
                <PresetTile
                  key={p.id}
                  preset={p}
                  selected={selectedPresetId === p.id}
                  onClick={() => setSelectedPresetId(p.id)}
                />
              ))}
            </div>
          )}

          <Collapsible>
            <CollapsibleTrigger
              asChild
              data-testid={TRYON.customPromptToggle}
            >
              <Button variant="ghost" className="self-start px-0 text-sm text-muted-foreground hover:text-foreground">
                <ChevronDown className="h-4 w-4 mr-1.5" /> Advanced: describe your own style
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g., 'Pastel pink balayage from mid-length with cool undertone' or 'Coffin nails with french chrome tips'"
                data-testid={TRYON.customPromptInput}
                className="min-h-[90px]"
              />
              <div className="mt-1 text-xs text-muted-foreground">
                A custom description can be combined with a preset, or used on its own.
              </div>
            </CollapsibleContent>
          </Collapsible>

          <div className="sticky bottom-3 z-30">
            <div className="rounded-2xl border border-border bg-background/85 backdrop-blur p-3 flex items-center gap-3">
              <div className="text-sm text-muted-foreground flex-1">
                {!photo && "Upload a photo to begin."}
                {photo && !selectedPresetId && !customPrompt.trim() && "Pick a preset or type a custom style."}
                {photo && (selectedPresetId || customPrompt.trim()) && "Ready to generate."}
              </div>
              <Button
                size="lg"
                onClick={generate}
                disabled={!canGenerate}
                data-testid={TRYON.generateButton}
              >
                {generating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Generating…
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" /> Generate look
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TryOnPage;
