import { useMemo } from "react";
import { useQuizStore } from "./store/quiz";
import { parties, domains, questionsLong, questionsShort } from "./data";
import { validateAll } from "./lib/validate";
import { Stamp } from "./components/Marks";
import DevErrorScreen from "./components/DevErrorScreen";
import IntroScreen from "./components/IntroScreen";
import QuestionScreen from "./components/QuestionScreen";
import ResultsScreen from "./components/ResultsScreen";

export default function App() {
  // Validate the curated data once at startup. If it fails, the curator sees a
  // clear developer error screen instead of the app.
  const issues = useMemo(
    () => validateAll(parties, domains, questionsLong, questionsShort),
    [],
  );

  const phase = useQuizStore((s) => s.phase);

  if (issues.length > 0) {
    return <DevErrorScreen issues={issues} />;
  }

  return (
    <div className="min-h-screen px-5 pb-28 sm:px-8">
      <header className="mx-auto w-full max-w-page pt-7">
        <div className="flex items-center justify-between gap-4 pb-3">
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Politisk kunnskapstest
          </span>
          <Stamp rotate={3} className="hidden sm:inline-flex">
            Stortinget 2025–2029
          </Stamp>
        </div>
        <hr className="rule-hand" />
      </header>
      <main className="mx-auto w-full max-w-page pt-14 sm:pt-20">
        <div key={phase} className="rise-in">
          {phase === "intro" && <IntroScreen />}
          {phase === "quiz" && <QuestionScreen />}
          {phase === "results" && <ResultsScreen />}
        </div>
      </main>
    </div>
  );
}
