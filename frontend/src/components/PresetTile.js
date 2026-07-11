import { motion } from "framer-motion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { TRYON } from "@/constants/testIds";
import { cn } from "@/lib/utils";

export const PresetTile = ({ preset, selected, onClick }) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -2 }}
      data-testid={TRYON.presetTile}
      data-preset-id={preset.id}
      className={cn(
        "group text-left rounded-2xl overflow-hidden border bg-card transition-shadow duration-200",
        selected
          ? "border-[hsl(var(--olan-teal))] ring-2 ring-[hsl(var(--olan-teal))] ring-offset-2 ring-offset-background shadow-[0_18px_50px_-28px_hsl(var(--olan-shadow)/0.45)]"
          : "border-border hover:shadow-[0_10px_30px_-18px_hsl(var(--olan-shadow)/0.35)]"
      )}
    >
      <AspectRatio ratio={4 / 5} className="bg-muted">
        {preset.thumbnail_url ? (
          <img
            src={preset.thumbnail_url}
            alt={preset.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-xs text-muted-foreground">
            No preview
          </div>
        )}
      </AspectRatio>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="font-medium text-sm truncate">{preset.name}</div>
          {preset.badge && (
            <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
              {preset.badge}
            </Badge>
          )}
        </div>
        {preset.description && (
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{preset.description}</p>
        )}
      </div>
    </motion.button>
  );
};
