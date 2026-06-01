import type { QuizResult } from "../types";
import { parties } from "../data";

interface Props {
  result: QuizResult;
}

export default function PartyBreakdown({ result }: Props) {
  // One bar per party with at least one position question in this run.
  // Procedural questions are excluded (they have no associated_party in scoring).
  const data = parties
    .filter((p) => result.by_party[p.id].total > 0)
    .map((p) => {
      const { correct, total } = result.by_party[p.id];
      return {
        label: p.short_no,
        name: p.name_no,
        color: p.color,
        pct: Math.round((correct / total) * 100),
        correct,
        total,
      };
    });

  if (data.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-baseline gap-3">
        <span className="index">02</span>
        <h2 className="font-display text-xl font-medium">Etter parti</h2>
      </div>
      <p className="max-w-2xl text-sm text-muted">
        Andel riktige svar om hvert partis standpunkter. Spørsmål om
        statsforfatning og prosedyre er ikke med her.
      </p>
      <ul className="space-y-4">
        {data.map((p) => (
          <li key={p.label} className="flex items-center gap-4">
            <span
              className="tnum w-12 shrink-0 text-sm font-semibold"
              title={p.name}
              style={{ color: p.color }}
            >
              {p.label}
            </span>
            <div className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-paper">
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(p.pct, 2)}%`, backgroundColor: p.color }}
              />
            </div>
            <span className="tnum w-20 shrink-0 text-right text-sm">
              <span className="text-ink">{p.pct}%</span>
              <span className="ml-1.5 text-muted">
                {p.correct}/{p.total}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
