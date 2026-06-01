interface Props {
  current: number; // 1-based
  total: number;
}

export default function ProgressBar({ current, total }: Props) {
  const label = `Spørsmål ${current} av ${total}`;
  // For long quizzes a dot-per-question row gets unwieldy, so fall back to a
  // ruled bar; short quizzes get the tactile row of inked ticks.
  const useDots = total <= 16;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="label">Spørsmål</span>
        <span className="tnum text-base">
          <span className="text-ink">{String(current).padStart(2, "0")}</span>
          <span className="text-muted"> / {String(total).padStart(2, "0")}</span>
        </span>
      </div>

      {useDots ? (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={total}
          className="flex flex-wrap items-center gap-2"
        >
          {Array.from({ length: total }, (_, i) => {
            const done = i < current - 1;
            const here = i === current - 1;
            return (
              <span
                key={i}
                aria-hidden="true"
                className={
                  here
                    ? "h-3.5 w-3.5 rounded-full bg-vermilion ring-2 ring-vermilion ring-offset-2 ring-offset-paper"
                    : done
                      ? "h-3.5 w-3.5 rounded-full bg-ink"
                      : "h-3.5 w-3.5 rounded-full border-2 border-rule"
                }
              />
            );
          })}
        </div>
      ) : (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={total}
          className="h-2 w-full rounded-full border border-ink bg-paper-2"
        >
          <div
            className="h-full rounded-full bg-ink transition-[width] duration-300 ease-out"
            style={{ width: `${total > 0 ? (current / total) * 100 : 0}%` }}
          />
        </div>
      )}
    </div>
  );
}
