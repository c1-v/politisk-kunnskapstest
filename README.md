# Politisk kunnskapstest

A small, local-only web app that tests a Norwegian voter's **knowledge** of the
political landscape: what the Stortinget parties stand for and how the political
system works, broken down by party and by policy domain.

## What it is, and what it deliberately is not

- It measures **what you know**, not what you believe.
- It is **not a valgomat**. A valgomat asks what you think and matches you to
  parties. This tool asks what you know and shows where your knowledge is strong
  or weak.
- It is **not** a vote-eligibility test and gives no advice on who to vote for.

Everything runs in the browser. There is no backend, no deployment, no
analytics, no accounts, and no browser storage. State resets on refresh. But this is subject to change.

## Running locally

Requires Node 20+ (developed on Node 22). pnpm is preferred; npm works too.

```bash
pnpm install
pnpm dev        # start the dev server
pnpm test       # run the scoring unit tests (Vitest)
pnpm build      # produce a production bundle in dist/
pnpm preview    # serve the built bundle locally
```

With npm, substitute `npm install`, `npm run dev`, `npm test`, `npm run build`,
`npm run preview`.

## The question bank is the source of truth

All content lives in four JSON files under `src/data/`:

- `questions.long.json`: the full question bank
- `questions.short.json`: the subset where `in_short: true`
- `parties.json`: the nine Stortinget parties for 2025–2029
- `domains.json`: the seven policy domains

**These files are the single source of truth. Do not edit question content from
inside the React application.** The app loads the data verbatim via static
imports at build time and never mutates it. All edits (adding questions, fixing
a typo, correcting a fact) must be made by the curator directly in the JSON.
If something looks like a typo or factual error in the app, it should be fixed in
the JSON, not patched in the UI.

### Data shapes

`parties.json` and `domains.json` are objects with a documentation `_note` field
and a `parties` / `domains` array respectively (the `_note` is ignored at
runtime). `questions.long.json` and `questions.short.json` are arrays of
questions. The exact TypeScript shapes are in `src/types/index.ts`.

A question looks like this (see the existing files for real examples):

```json
{
  "id": "proc_grl_001",
  "type": "procedural_knowledge",
  "domain": "procedural",
  "associated_party": null,
  "in_short": false,
  "question_no": "Hva sier Grunnloven om hvor den lovgivende makt ligger?",
  "options": [
    { "id": "a", "text_no": "Hos Kongen i statsråd" },
    { "id": "b", "text_no": "Hos Stortinget" },
    { "id": "c", "text_no": "Hos Høyesterett" },
    { "id": "d", "text_no": "Hos statsministeren" }
  ],
  "correct_answer": "b",
  "explanation_no": "Grunnloven § 49 slår fast at folket utøver den lovgivende makt ved Stortinget.",
  "source": {
    "type": "official_document",
    "citation": "Kongeriket Norges Grunnlov § 49",
    "url": "https://lovdata.no/dokument/NL/lov/1814-05-17"
  },
  "version": "0.2",
  "added": "2026-05-27"
}
```

### Adding or editing a question

1. Add the object to `src/data/questions.long.json`.
2. If it should also appear in the short test, set `in_short: true` **and** add a
   copy to `src/data/questions.short.json` (the short file must be a subset of the
   long file).
3. Use a unique `id`. Position questions set `type: "position_knowledge"` and an
   `associated_party`; procedural questions set `type: "procedural_knowledge"`
   and `associated_party: null`.
4. Reload the app. A **startup validator** (`src/lib/validate.ts`) checks all
   four files on load: required fields, exactly four options `a/b/c/d`, a valid
   `correct_answer`, an allowed `domain`, a valid (or null) `associated_party`,
   no duplicate ids, and that every short question exists in the long file with
   `in_short: true`. If anything is wrong, the app renders a developer error
   screen (`DevErrorScreen`) listing the issues instead of starting. Fix the
   JSON and reload.

### Neutrality rules for question authoring

The bank was curated under a strict neutrality review. When authoring:

- **Cite a primary source** for every question (a vedtatt partiprogram, a
  statute, or stortinget.no) in `source.citation` (and `source.url` where
  available).
- **Keep the four options parallel** in length and grammatical structure so the
  correct answer is not given away by form.
- **Distinguish position-knowledge from procedural-knowledge.** Position
  questions test what a party has decided; procedural questions test how the
  system works.
- **Avoid contested empirical claims.** Test what a party's program says or what
  a statute states, not whether a policy is good or works.

## Notes

- **This is an MVP, not production.** Local use only. The party hex colors in
  `parties.json` are conventional media/Wikipedia values, not official brand
  colors. Confirm against each party's visual-profile guidelines before any
  production use (see the `_note` in `parties.json`).
- Bokmål only for v1. The code is structured so Nynorsk and English can be added
  later, but no i18n infrastructure is included yet.

## License

The code is released under the [MIT License](LICENSE).

The question-bank content under `src/data/` (questions, explanations, and
curated source citations) is part of the same release for now; if it later
needs different terms, the curator can add a separate content license.
