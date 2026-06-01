import { describe, it, expect } from "vitest";
import {
  scoreQuiz,
  findStrongestDomain,
  findWeakestDomain,
  findStrongestParty,
  findWeakestParty,
} from "../lib/scoring";
import type { Domain, PartyId, Question, UserAnswer } from "../types";

// --- Fixture builders -------------------------------------------------------

let counter = 0;

function makeQuestion(overrides: Partial<Question> = {}): Question {
  counter += 1;
  return {
    id: `q_${counter}`,
    type: "position_knowledge",
    domain: "economy",
    associated_party: "ap",
    in_short: false,
    question_no: "Spørsmål?",
    options: [
      { id: "a", text_no: "A" },
      { id: "b", text_no: "B" },
      { id: "c", text_no: "C" },
      { id: "d", text_no: "D" },
    ],
    correct_answer: "a",
    explanation_no: "Fordi.",
    source: { type: "party_program", citation: "Kilde" },
    version: "0.1",
    added: "2026-01-01",
    ...overrides,
  };
}

function answerFor(q: Question, correct: boolean): UserAnswer {
  const selected = correct ? q.correct_answer : q.correct_answer === "a" ? "b" : "a";
  return {
    question_id: q.id,
    selected_option: selected,
    is_correct: correct,
    time_ms: 1000,
  };
}

/** Build N questions in a domain (optionally a party) and answer `nCorrect` of them. */
function block(
  n: number,
  nCorrect: number,
  opts: { domain?: Domain; party?: PartyId | null; type?: Question["type"] } = {},
): { questions: Question[]; answers: UserAnswer[] } {
  const questions: Question[] = [];
  const answers: UserAnswer[] = [];
  for (let i = 0; i < n; i++) {
    const q = makeQuestion({
      domain: opts.domain ?? "economy",
      associated_party: opts.party === undefined ? "ap" : opts.party,
      type: opts.type ?? "position_knowledge",
    });
    questions.push(q);
    answers.push(answerFor(q, i < nCorrect));
  }
  return { questions, answers };
}

// --- Tests ------------------------------------------------------------------

describe("scoreQuiz", () => {
  it("scores a perfect run", () => {
    const { questions, answers } = block(5, 5);
    const r = scoreQuiz(answers, questions);
    expect(r.total_questions).toBe(5);
    expect(r.correct).toBe(5);
    expect(r.by_domain.economy).toEqual({ correct: 5, total: 5 });
  });

  it("scores a zero run", () => {
    const { questions, answers } = block(4, 0);
    const r = scoreQuiz(answers, questions);
    expect(r.correct).toBe(0);
    expect(r.by_domain.economy).toEqual({ correct: 0, total: 4 });
  });

  it("scores a partial run", () => {
    const { questions, answers } = block(4, 2);
    const r = scoreQuiz(answers, questions);
    expect(r.correct).toBe(2);
    expect(r.total_questions).toBe(4);
  });

  it("excludes procedural questions from the party breakdown", () => {
    const pos = block(3, 3, { domain: "economy", party: "ap" });
    const proc = block(2, 2, {
      domain: "procedural",
      party: null,
      type: "procedural_knowledge",
    });
    const questions = [...pos.questions, ...proc.questions];
    const answers = [...pos.answers, ...proc.answers];
    const r = scoreQuiz(answers, questions);

    // Procedural counts toward the domain tally but not any party tally.
    expect(r.by_domain.procedural).toEqual({ correct: 2, total: 2 });
    expect(r.by_party.ap).toEqual({ correct: 3, total: 3 });
    const partyTotal = Object.values(r.by_party).reduce(
      (sum, t) => sum + t.total,
      0,
    );
    expect(partyTotal).toBe(3); // only the 3 position questions
  });

  it("handles a run with no procedural questions", () => {
    const { questions, answers } = block(5, 3, { domain: "economy" });
    const r = scoreQuiz(answers, questions);
    expect(r.by_domain.procedural).toEqual({ correct: 0, total: 0 });
    expect(r.correct).toBe(3);
  });
});

describe("find strongest / weakest", () => {
  it("ranks domains by percent correct, ignoring categories with < 3 questions", () => {
    // economy: 4/4 = 100%, climate: 1/4 = 25%, education: 2/2 (excluded, < 3).
    const eco = block(4, 4, { domain: "economy" });
    const cli = block(4, 1, { domain: "climate" });
    const edu = block(2, 0, { domain: "education" });
    const questions = [...eco.questions, ...cli.questions, ...edu.questions];
    const answers = [...eco.answers, ...cli.answers, ...edu.answers];
    const r = scoreQuiz(answers, questions);

    expect(findStrongestDomain(r)).toBe("economy");
    // education has 0% but only 2 questions, so it must NOT be the weakest.
    expect(findWeakestDomain(r)).toBe("climate");
  });

  it("returns null for strongest/weakest when no category has >= 3 questions", () => {
    // Imbalanced coverage: every domain has only 1–2 questions.
    const a = block(2, 1, { domain: "economy" });
    const b = block(2, 2, { domain: "climate" });
    const r = scoreQuiz([...a.answers, ...b.answers], [...a.questions, ...b.questions]);
    expect(findStrongestDomain(r)).toBeNull();
    expect(findWeakestDomain(r)).toBeNull();
  });

  it("ranks parties by percent correct with the same >= 3 threshold", () => {
    const ap = block(4, 4, { domain: "economy", party: "ap" }); // 100%
    const h = block(4, 1, { domain: "economy", party: "h" }); // 25%
    const sv = block(2, 0, { domain: "economy", party: "sv" }); // excluded
    const questions = [...ap.questions, ...h.questions, ...sv.questions];
    const answers = [...ap.answers, ...h.answers, ...sv.answers];
    const r = scoreQuiz(answers, questions);

    expect(findStrongestParty(r)).toBe("ap");
    expect(findWeakestParty(r)).toBe("h");
  });

  it("returns null party rankings when there are no position questions", () => {
    const { questions, answers } = block(5, 3, {
      domain: "procedural",
      party: null,
      type: "procedural_knowledge",
    });
    const r = scoreQuiz(answers, questions);
    expect(findStrongestParty(r)).toBeNull();
    expect(findWeakestParty(r)).toBeNull();
  });
});
