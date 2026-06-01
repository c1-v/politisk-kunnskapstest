import type { Party, DomainMeta, Question, Domain, PartyId } from "../types";

const ALLOWED_DOMAINS: Domain[] = [
  "economy",
  "climate",
  "immigration",
  "healthcare",
  "education",
  "foreign_policy",
  "procedural",
];

const OPTION_IDS = ["a", "b", "c", "d"] as const;

const REQUIRED_QUESTION_FIELDS: (keyof Question)[] = [
  "id",
  "type",
  "domain",
  "associated_party",
  "in_short",
  "question_no",
  "options",
  "correct_answer",
  "explanation_no",
  "source",
  "version",
  "added",
];

/**
 * Hand-rolled validation of all four data files. Returns a list of
 * human-readable issues; an empty array means the data is valid.
 *
 * Runs at app startup so the curator sees a clear error screen if a JSON
 * edit breaks an invariant.
 */
export function validateAll(
  parties: Party[],
  domains: DomainMeta[],
  long: Question[],
  short: Question[],
): string[] {
  const issues: string[] = [];

  const partyIds = new Set<PartyId>(parties.map((p) => p.id));
  const domainIds = new Set<string>(domains.map((d) => d.id));

  // Sanity-check the allowed-domain table against domains.json.
  for (const d of ALLOWED_DOMAINS) {
    if (!domainIds.has(d)) {
      issues.push(`domains.json mangler påkrevd domene: "${d}"`);
    }
  }

  const seenIds = new Set<string>();

  long.forEach((q, index) => {
    const label = q?.id ? `spørsmål "${q.id}"` : `spørsmål #${index} (mangler id)`;

    // Required fields present.
    for (const field of REQUIRED_QUESTION_FIELDS) {
      if (q[field] === undefined || q[field] === null) {
        // associated_party is allowed to be null; handle separately below.
        if (field === "associated_party" && q[field] === null) continue;
        issues.push(`${label}: mangler felt "${String(field)}"`);
      }
    }

    // Duplicate ids.
    if (q.id) {
      if (seenIds.has(q.id)) {
        issues.push(`${label}: duplisert id`);
      }
      seenIds.add(q.id);
    }

    // Exactly four options with ids a, b, c, d.
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      issues.push(`${label}: må ha nøyaktig fire svaralternativer`);
    } else {
      const optionIds = q.options.map((o) => o.id).sort();
      const expected = [...OPTION_IDS].sort();
      if (JSON.stringify(optionIds) !== JSON.stringify(expected)) {
        issues.push(
          `${label}: svaralternativene må ha id-ene a, b, c, d (fant ${optionIds.join(", ")})`,
        );
      }
    }

    // correct_answer matches an option id on this question.
    if (Array.isArray(q.options)) {
      const optionIds = new Set(q.options.map((o) => o.id));
      if (!optionIds.has(q.correct_answer)) {
        issues.push(
          `${label}: correct_answer "${q.correct_answer}" finnes ikke blant svaralternativene`,
        );
      }
    }

    // Domain is one of the seven allowed values.
    if (!ALLOWED_DOMAINS.includes(q.domain)) {
      issues.push(`${label}: ugyldig domene "${q.domain}"`);
    }

    // associated_party is null or a valid party id.
    if (q.associated_party !== null && !partyIds.has(q.associated_party)) {
      issues.push(`${label}: ugyldig associated_party "${q.associated_party}"`);
    }
  });

  // Every short question is also in long and has in_short: true.
  const longById = new Map<string, Question>(long.map((q) => [q.id, q]));
  short.forEach((q, index) => {
    const label = q?.id ? `kort-spørsmål "${q.id}"` : `kort-spørsmål #${index}`;
    const inLong = longById.get(q.id);
    if (!inLong) {
      issues.push(`${label}: finnes ikke i questions.long.json`);
    } else if (inLong.in_short !== true) {
      issues.push(`${label}: har ikke in_short: true i questions.long.json`);
    }
  });

  return issues;
}
