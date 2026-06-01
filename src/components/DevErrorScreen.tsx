interface Props {
  issues: string[];
}

/**
 * Developer-facing error screen shown when the data files fail startup
 * validation. Helps the curator catch JSON edits that break an invariant.
 * Not part of the normal user flow.
 */
export default function DevErrorScreen({ issues }: Props) {
  return (
    <div className="min-h-screen px-5 py-12 sm:px-8">
      <main className="mx-auto w-full max-w-page" role="alert">
        <span className="hand text-2xl text-incorrect" aria-hidden="true">
          oi
        </span>
        <p className="label mt-2 text-incorrect">Datavalidering feilet</p>
        <h1 className="mt-3 font-display text-2xl text-incorrect">
          Spørsmålsbanken har {issues.length} feil
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          Rett opp JSON-filene i{" "}
          <code className="rounded bg-paper-2 px-1.5 py-0.5 font-display text-sm">
            src/data/
          </code>{" "}
          og last siden på nytt.
        </p>
        <ol className="mt-8 space-y-2">
          {issues.map((issue, i) => (
            <li
              key={i}
              className="flex gap-4 rounded border-2 border-incorrect/40 bg-incorrect/[0.05] px-4 py-3 text-base"
            >
              <span className="index text-incorrect">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{issue}</span>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
