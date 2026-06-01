import type {
  Domain,
  PartyId,
  Question,
  QuizResult,
  UserAnswer,
} from "../types";

const ALL_DOMAINS: Domain[] = [
  "economy",
  "climate",
  "immigration",
  "healthcare",
  "education",
  "foreign_policy",
  "procedural",
];

const ALL_PARTIES: PartyId[] = [
  "ap",
  "frp",
  "h",
  "sv",
  "sp",
  "r",
  "mdg",
  "krf",
  "v",
];

// Categories with fewer than this many questions in a run are excluded from
// strongest/weakest calculations (too few to be meaningful).
const MIN_FOR_RANKING = 3;

function emptyDomainTally(): QuizResult["by_domain"] {
  return ALL_DOMAINS.reduce(
    (acc, d) => {
      acc[d] = { correct: 0, total: 0 };
      return acc;
    },
    {} as QuizResult["by_domain"],
  );
}

function emptyPartyTally(): QuizResult["by_party"] {
  return ALL_PARTIES.reduce(
    (acc, p) => {
      acc[p] = { correct: 0, total: 0 };
      return acc;
    },
    {} as QuizResult["by_party"],
  );
}

/**
 * Score a completed quiz. Party tallies only count position-knowledge
 * questions with a non-null associated_party; procedural questions are
 * excluded from the party breakdown.
 */
export function scoreQuiz(
  answers: UserAnswer[],
  questions: Question[],
): QuizResult {
  const byId = new Map<string, Question>(questions.map((q) => [q.id, q]));

  const by_domain = emptyDomainTally();
  const by_party = emptyPartyTally();
  let correct = 0;

  for (const ans of answers) {
    const q = byId.get(ans.question_id);
    if (!q) continue;

    if (ans.is_correct) correct += 1;

    by_domain[q.domain].total += 1;
    if (ans.is_correct) by_domain[q.domain].correct += 1;

    if (q.type === "position_knowledge" && q.associated_party !== null) {
      const tally = by_party[q.associated_party];
      tally.total += 1;
      if (ans.is_correct) tally.correct += 1;
    }
  }

  return {
    total_questions: answers.length,
    correct,
    by_domain,
    by_party,
    answers,
  };
}

type Tally = { correct: number; total: number };

/**
 * Returns the id with the best/worst percent-correct among categories that
 * have at least MIN_FOR_RANKING questions. Ties are broken by the order of
 * `ids` (deterministic). Returns null if no category qualifies.
 */
function rank<T extends string>(
  ids: T[],
  tallies: Record<T, Tally>,
  mode: "strongest" | "weakest",
): T | null {
  let best: T | null = null;
  let bestPct = mode === "strongest" ? -1 : 2;

  for (const id of ids) {
    const { correct, total } = tallies[id];
    if (total < MIN_FOR_RANKING) continue;
    const pct = correct / total;
    if (mode === "strongest" ? pct > bestPct : pct < bestPct) {
      bestPct = pct;
      best = id;
    }
  }

  return best;
}

export function findStrongestDomain(result: QuizResult): Domain | null {
  return rank(ALL_DOMAINS, result.by_domain, "strongest");
}

export function findWeakestDomain(result: QuizResult): Domain | null {
  return rank(ALL_DOMAINS, result.by_domain, "weakest");
}

export function findStrongestParty(result: QuizResult): PartyId | null {
  return rank(ALL_PARTIES, result.by_party, "strongest");
}

export function findWeakestParty(result: QuizResult): PartyId | null {
  return rank(ALL_PARTIES, result.by_party, "weakest");
}
