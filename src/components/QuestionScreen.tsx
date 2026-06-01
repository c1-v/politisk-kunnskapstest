import { useEffect } from "react";
import { useQuizStore } from "../store/quiz";
import type { OptionId } from "../types";
import ProgressBar from "./ProgressBar";
import QuestionCard from "./QuestionCard";
import SourceBox from "./SourceBox";

const KEY_TO_OPTION: Record<string, OptionId> = {
  "1": "a",
  "2": "b",
  "3": "c",
  "4": "d",
};

export default function QuestionScreen() {
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const selected = useQuizStore((s) => s.selected);
  const revealed = useQuizStore((s) => s.revealed);
  const answers = useQuizStore((s) => s.answers);
  const select = useQuizStore((s) => s.select);
  const confirm = useQuizStore((s) => s.confirm);
  const next = useQuizStore((s) => s.next);

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  // Keyboard navigation: 1–4 select an option, Enter confirms, Enter again advances.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!revealed && KEY_TO_OPTION[e.key]) {
        e.preventDefault();
        select(KEY_TO_OPTION[e.key]);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (!revealed) {
          if (selected !== null) confirm();
        } else {
          next();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [revealed, selected, select, confirm, next]);

  if (!question) return null;

  // The reveal status for this question (matches the just-pushed answer).
  const lastAnswer = revealed ? answers[answers.length - 1] : null;

  return (
    <div className="space-y-10">
      <ProgressBar current={currentIndex + 1} total={questions.length} />

      <QuestionCard
        question={question}
        selected={selected}
        revealed={revealed}
        onSelect={select}
      />

      {/* Politely announce correctness to assistive tech when revealed. */}
      <div aria-live="polite" className="sr-only">
        {lastAnswer
          ? lastAnswer.is_correct
            ? "Riktig svar"
            : "Feil svar"
          : ""}
      </div>

      {revealed && <SourceBox question={question} />}

      <div className="flex items-center justify-end gap-4 pt-2">
        {!revealed && selected === null && (
          <span className="hand text-xl text-muted" aria-hidden="true">
            velg et alternativ, eller trykk 1–4
          </span>
        )}
        {!revealed ? (
          <button
            type="button"
            className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-30"
            disabled={selected === null}
            onClick={confirm}
          >
            Bekreft svar
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={next}>
            {isLast ? "Se resultat →" : "Neste →"}
          </button>
        )}
      </div>
    </div>
  );
}
