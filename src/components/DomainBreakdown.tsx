import type { QuizResult } from "../types";
import { domains } from "../data";

interface Props {
  result: QuizResult;
}

export default function DomainBreakdown({ result }: Props) {
  // One bar per domain that had at least one question in this run.
  const data = domains
    .filter((d) => result.by_domain[d.id].total > 0)
    .map((d) => {
      const { correct, total } = result.by_domain[d.id];
      return {
        label: d.label_no,
        pct: Math.round((correct / total) * 100),
        correct,
        total,
      };
    });

  if (data.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-baseline gap-3">
        <span className="index">01</span>
        <h2 className="font-display text-xl font-medium">Etter politikkområde</h2>
      </div>
      <ul className="space-y-4">
        {data.map((d) => (
          <li key={d.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-base">{d.label}</span>
              <span className="tnum shrink-0 text-base">
                <span className="text-ink">{d.pct}%</span>
                <span className="ml-2 text-sm text-muted">
                  {d.correct}/{d.total}
                </span>
              </span>
            </div>
            <InkBar pct={d.pct} color="var(--ink)" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A riso bar: ink fill on a ruled track, printed a hair off-register. */
export function InkBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-3.5 w-full overflow-visible rounded-full border-2 border-ink bg-paper">
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{
          width: `${Math.max(pct, 2)}%`,
          backgroundColor: color,
          boxShadow: "2px 2px 0 -1px var(--vermilion-soft)",
        }}
      />
    </div>
  );
}
