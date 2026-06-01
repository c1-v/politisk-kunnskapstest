import { useMemo } from "react";
import { useQuizStore } from "../store/quiz";
import { domains } from "../data";
import {
  scoreQuiz,
  findStrongestDomain,
  findWeakestDomain,
} from "../lib/scoring";
import type { Domain, OptionId, Question } from "../types";
import DomainBreakdown from "./DomainBreakdown";
import PartyBreakdown from "./PartyBreakdown";
import { HandCircle } from "./Marks";

function domainLabel(id: Domain): string {
  return domains.find((d) => d.id === id)?.label_no ?? id;
}

function optionText(q: Question, id: OptionId): string {
  return q.options.find((o) => o.id === id)?.text_no ?? id;
}

export default function ResultsScreen() {
  const questions = useQuizStore((s) => s.questions);
  const answers = useQuizStore((s) => s.answers);
  const reset = useQuizStore((s) => s.reset);

  const result = useMemo(() => scoreQuiz(answers, questions), [answers, questions]);

  const byId = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions],
  );

  const strongest = findStrongestDomain(result);
  const weakest = findWeakestDomain(result);
  // Strongest and weakest can collapse to the same domain when only one
  // qualifies (>= 3 questions); only show the "minst" clause when it differs.
  const showWeakest = weakest !== null && weakest !== strongest;

  const pct =
    result.total_questions > 0
      ? Math.round((result.correct / result.total_questions) * 100)
      : 0;

  const wrong = result.answers.filter((a) => !a.is_correct);

  return (
    <div className="space-y-20">
      <header className="space-y-6">
        <p className="hand text-2xl text-vermilion" aria-hidden="true">
          slik gikk det
        </p>
        <p className="label">Resultat</p>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
          <span className="relative inline-block px-6 py-3">
            <HandCircle loose />
            <span className="tnum text-figure font-semibold leading-none text-ink">
              {result.correct}
              <span className="text-muted">/{result.total_questions}</span>
            </span>
          </span>
          <span className="tnum font-display text-3xl font-medium text-vermilion">
            {pct}%
          </span>
        </div>
        {(strongest || showWeakest) && (
          <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">
            {strongest && (
              <>
                Du kan mest om{" "}
                <span className="font-medium text-ink underline decoration-correct decoration-2 underline-offset-2">
                  {domainLabel(strongest)}
                </span>
                {showWeakest ? ", " : "."}
              </>
            )}
            {showWeakest && weakest && (
              <>
                og minst om{" "}
                <span className="font-medium text-ink underline decoration-incorrect decoration-2 underline-offset-2">
                  {domainLabel(weakest)}
                </span>
                .
              </>
            )}{" "}
            <span className="text-base text-muted">
              Områder med færre enn tre spørsmål er ikke regnet med her.
            </span>
          </p>
        )}
      </header>

      <div className="grid gap-12 rounded border-2 border-ink bg-paper-2 p-7 misprint sm:grid-cols-2 sm:gap-10">
        <DomainBreakdown result={result} />
        <PartyBreakdown result={result} />
      </div>

      {wrong.length > 0 && (
        <section className="space-y-7">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl font-medium">
                Spørsmål du svarte feil på
              </h2>
              <span className="hand text-2xl text-incorrect" aria-hidden="true">
                til repetisjon
              </span>
            </div>
            <span className="tnum text-base text-muted">{wrong.length}</span>
          </div>
          <ol className="space-y-5">
            {wrong.map((a, i) => {
              const q = byId.get(a.question_id);
              if (!q) return null;
              return (
                <li
                  key={a.question_id}
                  className="grid gap-4 rounded border-2 border-rule bg-paper-2 p-6 sm:grid-cols-[64px_1fr] sm:gap-6"
                >
                  <span className="tnum font-display text-2xl font-semibold text-vermilion">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="max-w-2xl space-y-4">
                    <p className="font-display text-lg font-medium leading-snug">
                      {q.question_no}
                    </p>
                    <div className="space-y-1.5">
                      <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                        <span className="label text-incorrect">Ditt svar</span>
                        <span className="text-muted line-through decoration-incorrect/60">
                          {optionText(q, a.selected_option)}
                        </span>
                      </p>
                      <p className="flex flex-wrap items-baseline gap-x-3 text-base">
                        <span className="label text-correct">Riktig</span>
                        <span className="font-medium">
                          {optionText(q, q.correct_answer)}
                        </span>
                      </p>
                    </div>
                    <p className="text-base leading-relaxed text-ink-soft">
                      {q.explanation_no}
                    </p>
                    <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
                      <span className="label text-blue">Kilde</span>
                      {q.source.url ? (
                        <a
                          className="text-blue underline decoration-blue/40 decoration-2 underline-offset-2 hover:decoration-blue"
                          href={q.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {q.source.citation}
                        </a>
                      ) : (
                        <span className="text-muted">{q.source.citation}</span>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="flex items-center gap-4 border-t-2 border-ink pt-8">
        <button type="button" className="btn btn-ghost" onClick={reset}>
          ↺ Start på nytt
        </button>
        <span className="hand text-xl text-muted" aria-hidden="true">
          prøv en gang til!
        </span>
      </div>
    </div>
  );
}
