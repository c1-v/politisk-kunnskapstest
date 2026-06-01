import { create } from "zustand";
import type { OptionId, Question, UserAnswer } from "../types";
import { questionsLong, questionsShort } from "../data";

export type Phase = "intro" | "quiz" | "results";
export type QuizLength = "long" | "short";

interface QuizState {
  phase: Phase;
  quizLength: QuizLength | null;
  questions: Question[];
  currentIndex: number;
  answers: UserAnswer[];
  selected: OptionId | null;
  revealed: boolean;
  questionStart: number;

  startQuiz: (length: QuizLength) => void;
  select: (option: OptionId) => void;
  confirm: () => void;
  next: () => void;
  reset: () => void;
}

// Deterministic ordering by id so the same quiz produces the same order every
// run (useful for the curator testing). Randomization can come later.
function ordered(questions: Question[]): Question[] {
  return [...questions].sort((a, b) => a.id.localeCompare(b.id));
}

export const useQuizStore = create<QuizState>((set, get) => ({
  phase: "intro",
  quizLength: null,
  questions: [],
  currentIndex: 0,
  answers: [],
  selected: null,
  revealed: false,
  questionStart: 0,

  startQuiz: (length) => {
    const source = length === "long" ? questionsLong : questionsShort;
    set({
      phase: "quiz",
      quizLength: length,
      questions: ordered(source),
      currentIndex: 0,
      answers: [],
      selected: null,
      revealed: false,
      questionStart: Date.now(),
    });
  },

  select: (option) => {
    if (get().revealed) return;
    set({ selected: option });
  },

  confirm: () => {
    const { revealed, selected, questions, currentIndex, answers, questionStart } =
      get();
    if (revealed || selected === null) return;
    const q = questions[currentIndex];
    const answer: UserAnswer = {
      question_id: q.id,
      selected_option: selected,
      is_correct: selected === q.correct_answer,
      time_ms: Date.now() - questionStart,
    };
    set({ revealed: true, answers: [...answers, answer] });
  },

  next: () => {
    const { currentIndex, questions } = get();
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questions.length) {
      set({ phase: "results" });
      return;
    }
    set({
      currentIndex: nextIndex,
      selected: null,
      revealed: false,
      questionStart: Date.now(),
    });
  },

  reset: () => {
    set({
      phase: "intro",
      quizLength: null,
      questions: [],
      currentIndex: 0,
      answers: [],
      selected: null,
      revealed: false,
      questionStart: 0,
    });
  },
}));
