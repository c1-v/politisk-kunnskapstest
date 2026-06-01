import type { Question } from "../types";

interface Props {
  question: Question;
}

export default function SourceBox({ question }: Props) {
  const { source, explanation_no } = question;

  return (
    <div className="rise-in relative rounded border-2 border-ink bg-paper-2 p-6 misprint">
      <span
        aria-hidden="true"
        className="hand absolute -top-4 left-5 bg-paper-2 px-2 text-2xl text-vermilion"
      >
        hvorfor?
      </span>
      <p className="label mb-3">Forklaring</p>
      <p className="max-w-2xl text-base leading-relaxed">{explanation_no}</p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-rule pt-3 text-sm">
        <span className="label text-blue">Kilde</span>
        {source.url ? (
          <a
            className="text-blue underline decoration-blue/40 decoration-2 underline-offset-2 transition hover:decoration-blue"
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {source.citation}
          </a>
        ) : (
          <span className="text-muted">{source.citation}</span>
        )}
      </p>
    </div>
  );
}
