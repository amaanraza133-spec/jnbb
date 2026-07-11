import { useCallback, useRef, useState } from "react";
import { Camera, ImagePlus, RefreshCw, Trash2, Upload } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { UPLOADER } from "@/constants/testIds";
import { api, toAbsoluteUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const PhotoUploader = ({ photo, onUploaded, onCleared }) => {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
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
        onUploaded?.(data);
        toast.success("Photo uploaded");
      } catch (e) {
        console.error(e);
        toast.error(e?.response?.data?.detail || "Upload failed.");
      } finally {
        setUploading(false);
      }
    },
    [onUploaded]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) doUpload(f);
  };

  const onChange = (e) => {
    const f = e.target.files?.[0];
    if (f) doUpload(f);
  };

  return (
    <div>
      {!photo && (
        <label
          htmlFor="photo-uploader-file"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          data-testid={UPLOADER.dropzone}
          className={cn(
            "block cursor-pointer rounded-2xl border border-dashed bg-card/60 p-6 sm:p-10 text-center transition-colors",
            dragOver
              ? "border-[hsl(var(--olan-teal))] bg-[hsl(var(--olan-teal))]/5"
              : "border-border hover:border-foreground/30"
          )}
        >
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-secondary text-foreground">
            {uploading ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
          </div>
          <div className="mt-4 font-display text-xl font-semibold">Upload your photo</div>
          <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">
            Drag & drop a portrait or hand photo, or click to browse. High-resolution, well-lit
            photos work best.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Button asChild size="sm">
              <span>
                <Upload className="h-4 w-4 mr-2" /> Choose file
              </span>
            </Button>
            <Button asChild variant="outline" size="sm">
              <span className="cursor-pointer">
                <Camera className="h-4 w-4 mr-2" /> Use camera
              </span>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Photos stay in your browser session • no account required
          </p>
          <input
            ref={inputRef}
            id="photo-uploader-file"
            type="file"
            accept="image/*"
            capture="user"
            className="sr-only"
            data-testid={UPLOADER.input}
            onChange={onChange}
          />
        </label>
      )}

      {photo && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <AspectRatio ratio={4 / 5}>
            <img
              src={toAbsoluteUrl(photo.url)}
              alt="Your uploaded portrait"
              className="h-full w-full object-cover"
            />
          </AspectRatio>
          <div className="p-3 flex items-center justify-between gap-2">
            <div className="text-xs text-muted-foreground truncate">
              {photo.original_name || photo.filename}
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid={UPLOADER.replace}
                onClick={() => inputRef.current?.click()}
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                data-testid={UPLOADER.clear}
                onClick={() => onCleared?.()}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Remove
              </Button>
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            data-testid={UPLOADER.input}
            onChange={onChange}
          />
        </div>
      )}
    </div>
  );
};
