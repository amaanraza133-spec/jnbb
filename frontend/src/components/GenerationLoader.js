import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { TRYON } from "@/constants/testIds";

const STEPS = [
  "Analyzing lighting & face geometry",
  "Applying selected style",
  "Refining edges & texture",
  "Final color grading",
];

export const GenerationLoader = ({ label = "Generating your look" }) => {
  const [progress, setProgress] = useState(5);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      // Asymptotic ease-out towards 92% over ~30s
      const p = Math.min(92, 100 * (1 - Math.exp(-elapsed / 12)));
      setProgress(Math.max(5, Math.round(p)));
      setStepIndex(Math.min(STEPS.length - 1, Math.floor(elapsed / 4)));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      data-testid={TRYON.loader}
      className="rounded-2xl border border-border bg-card overflow-hidden"
    >
      <div className="relative aspect-[4/5] w-full olan-loading-shimmer">
        <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
          <div className="text-center px-6">
            <div className="font-display text-lg font-semibold text-foreground">{label}</div>
            <div className="mt-1">This usually takes 10–25 seconds.</div>
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span data-testid={TRYON.loaderStatus}>{STEPS[stepIndex]}</span>
          <span>{progress}%</span>
        </div>
        <Progress
          value={progress}
          className="mt-2 h-1.5"
          data-testid={TRYON.loaderProgress}
        />
        <ul className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] text-muted-foreground">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className={
                i <= stepIndex
                  ? "text-foreground flex items-center gap-1"
                  : "flex items-center gap-1"
              }
            >
              <span
                className={
                  i <= stepIndex
                    ? "h-1.5 w-1.5 rounded-full bg-[hsl(var(--olan-teal))]"
                    : "h-1.5 w-1.5 rounded-full bg-muted-foreground/30"
                }
              />
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
