import { useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { TRYON } from "@/constants/testIds";
import { toAbsoluteUrl } from "@/lib/api";

export const BeforeAfterSlider = ({ beforeUrl, afterUrl, beforeAlt, afterAlt }) => {
  const [value, setValue] = useState(55);
  const wrapperRef = useRef(null);

  if (!beforeUrl || !afterUrl) return null;

  return (
    <div
      ref={wrapperRef}
      data-testid={TRYON.beforeAfterSlider}
      className="relative rounded-2xl overflow-hidden border border-border bg-card select-none"
      style={{ aspectRatio: "4 / 5" }}
    >
      {/* Before (bottom layer) */}
      <img
        src={toAbsoluteUrl(beforeUrl)}
        alt={beforeAlt || "Original photo"}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* After (top layer, clipped) */}
      <img
        src={toAbsoluteUrl(afterUrl)}
        alt={afterAlt || "Generated look"}
        data-testid={TRYON.resultImage}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
      />

      {/* Divider handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_0_1px_hsl(var(--olan-ink)/0.35)]"
        style={{ left: `${value}%`, transform: "translateX(-50%)" }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.5)] grid place-items-center text-[hsl(var(--olan-ink))]">
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 5l-6 7 6 7" />
            <path d="M16 5l6 7-6 7" />
          </svg>
        </div>
      </div>

      <div className="absolute top-3 left-3">
        <Badge variant="secondary" className="backdrop-blur bg-background/70">Before</Badge>
      </div>
      <div className="absolute top-3 right-3">
        <Badge className="bg-[hsl(var(--olan-teal))] text-white">After</Badge>
      </div>

      <div className="absolute bottom-3 inset-x-4">
        <Slider
          min={0}
          max={100}
          step={1}
          value={[value]}
          onValueChange={(v) => setValue(v?.[0] ?? 50)}
          aria-label="Before after slider"
          data-testid={TRYON.beforeAfterRange}
        />
      </div>
    </div>
  );
};
