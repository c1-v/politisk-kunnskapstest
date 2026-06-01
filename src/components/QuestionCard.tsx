import type { OptionId, Question } from "../types";
import { BallotBox, HandCircle } from "./Marks";

interface Props {
  question: Question;
  selected: OptionId | null;
  revealed: boolean;
  onSelect: (option: OptionId) => void;
}

const OPTION_LETTER: Record<OptionId, string> = {
  a: "A",
  b: "B",
  c: "C",
  d: "D",
};

export default function QuestionCard({
  question,
  selected,
  revealed,
  onSelect,
}: Props) {
  return (
    <div className="space-y-7">
      <h2 className="font-display text-2xl font-medium leading-snug sm:text-[32px]">
        {question.question_no}
      </h2>

      <div role="radiogroup" aria-label="Svaralternativer" className="space-y-3">
        {question.options.map((opt) => {
          const isSelected = selected === opt.id;
          const isCorrect = question.correct_answer === opt.id;
          const isWrongChoice = revealed && isSelected && !isCorrect;

          // The ballot box and the status word carry correctness, never colour
          // on its own, so the page still reads in greyscale or to a screen
          // reader.
          let boxState: "empty" | "checked" | "correct" | "wrong" = "empty";
          if (!revealed && isSelected) boxState = "checked";
          else if (revealed && isCorrect) boxState = "correct";
          else if (isWrongChoice) boxState = "wrong";

          let frame = "border-ink bg-paper-2";
          if (!revealed && isSelected) frame = "border-ink bg-paper-edge misprint";
          else if (revealed && isCorrect)
            frame = "border-correct bg-correct/[0.07]";
          else if (isWrongChoice) frame = "border-incorrect bg-incorrect/[0.06]";
          else if (revealed) frame = "border-rule bg-paper-2 opacity-55";

          return (
            <div key={opt.id} className="relative">
              {/* The hand-drawn ring lands over the correct answer on reveal. */}
              {revealed && isCorrect && <HandCircle />}
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={revealed}
                onClick={() => onSelect(opt.id)}
                className={`flex w-full items-center gap-4 rounded border-2 px-4 py-4 text-left transition-all duration-150 disabled:cursor-default ${frame} ${
                  !revealed
                    ? "hover:-translate-y-0.5 hover:bg-paper-edge"
                    : ""
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                  <BallotBox state={boxState} />
                </span>
                <span
                  aria-hidden="true"
                  className="tnum w-5 shrink-0 text-center font-display text-lg font-semibold text-muted"
                >
                  {OPTION_LETTER[opt.id]}
                </span>
                <span className="min-w-0 flex-1 text-base leading-snug">
                  {opt.text_no}
                </span>
                {revealed && isCorrect && (
                  <span className="hand shrink-0 self-center text-2xl text-correct">
                    riktig!
                  </span>
                )}
                {isWrongChoice && (
                  <span className="hand shrink-0 self-center text-2xl text-incorrect">
                    ditt svar
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
