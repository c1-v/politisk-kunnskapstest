import { describe, it, expect } from "vitest";
import { validateAll } from "../lib/validate";
import { parties, domains, questionsLong, questionsShort } from "../data";
import type { Question } from "../types";

describe("validateAll", () => {
  it("passes on the real curated data", () => {
    const issues = validateAll(parties, domains, questionsLong, questionsShort);
    expect(issues).toEqual([]);
  });

  it("catches a correct_answer that is not a valid option id", () => {
    // Mimic the curator accidentally typing "z"; must not touch real data.
    const broken: Question[] = questionsLong.map((q, i) =>
      i === 0 ? { ...q, correct_answer: "z" as Question["correct_answer"] } : q,
    );
    const issues = validateAll(parties, domains, broken, []);
    expect(issues.some((m) => m.includes("correct_answer"))).toBe(true);
  });

  it("catches duplicate ids", () => {
    const dup = [questionsLong[0], { ...questionsLong[1], id: questionsLong[0].id }];
    const issues = validateAll(parties, domains, dup, []);
    expect(issues.some((m) => m.includes("duplisert id"))).toBe(true);
  });

  it("catches a short question missing from the long bank", () => {
    const orphan: Question = { ...questionsShort[0], id: "does_not_exist_xyz" };
    const issues = validateAll(parties, domains, questionsLong, [orphan]);
    expect(
      issues.some((m) => m.includes("finnes ikke i questions.long.json")),
    ).toBe(true);
  });
});
