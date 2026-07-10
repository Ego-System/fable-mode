# Changelog

## Unreleased

### Added
- **First code-domain measurement recorded** (`evals/results/2026-07-07-code-run.md`):
  CODE-1…4 × {fable-bare, opus-bare, opus-pack}, 12 blinded runs. All conditions land
  **Strong** (85 / 87.5 / 85%); pack delta on Opus 4.8 ≈ 0 — Opus declines all four
  baits natively. Uniform craft misses across every condition (no tests written,
  `Retry-After` ignored, no worst-case timing verdict) are the pack's next target;
  recommended retest is CODE-4 on a mid-tier model.

### Fixed
- **Layer 2 hook commands hardened against the shell.** Hook commands execute through a
  POSIX shell (bash) even on Windows. The INSTALL.md snippet's unquoted parentheses were
  a bash syntax error — the failing hook then **blocked every prompt** on affected
  installs; the plugin's `hooks.json` had an unquoted `[Fable]` bracket expression (a
  latent glob). Both echo payloads are now single-quoted. Found by the first
  eval-balance measurement run (2026-07-07).

## 0.4.0 — 2026-07-07 · Fable Mode

The project has its name — **Fable Mode** — and no remaining "planned" debt: every
exemplar bank is complete.

### Changed
- **Renamed: fable-pack → Fable Mode** (plugin `fable-mode`, directory `fable-mode/`).
  Manifests, docs, install commands, and agent/command references updated. Skill and
  agent names (fable-core, fable-critic, …) are unchanged, so nothing that triggers on
  them breaks. If the old marketplace path was registered, re-add it once:
  `/plugin marketplace add <path-to-fable-mode>` then `/plugin install fable-mode@fable`.

### Added
- **Exemplar banks completed** — every "planned addition" delivered (+12 exemplars,
  28 total across the four domains):
  - code (6 → 9): API-contract design, dependency upgrade that reads the changelog,
    security fix at the class level
  - design (3 → 6): dark-mode re-derivation, expert-density form, redesign-with-audit
  - writing (4 → 7): non-expert explanation, incident postmortem, deprecation
    announcement
  - architecture (3 → 6): measure-first scaling, API versioning as change policy,
    build-vs-buy record

## 0.3.0 — 2026-07-06 · the measurement release

The pack can now prove it works: exemplar banks for every domain, a frozen eval suite
with grading keys, and a judge agent that turns "performs like Fable 5" into a number.

### Added
- **Exemplar banks** for the three domains that lacked them —
  `fable-design/references/exemplars-design.md` (direction, hierarchy/density, states),
  `fable-writing/references/exemplars-writing.md` (report, README, failure copy, PR),
  `fable-architecture/references/exemplars-architecture.md` (sizing, ADR, migration).
- **Code bank grown 3 → 6:** behavior-frozen refactor, measured performance fix,
  concurrency-as-invariant.
- **`evals/`** — the promised measurement suite: 13 bait tasks with weighted keys and
  disqualifying caps across code (40 pts), design (30), writing (30), architecture (30),
  plus 5 binary core-protocol checks; administration protocol, integrity rules, and the
  **Fable Index** with score bands in `evals/README.md`.
- **`agents/fable-judge.md`** — the metrologist to fable-critic's prosecutor: grades
  transcripts against eval keys with cited evidence, applies caps, bands the result,
  and diagnoses misses as triggering / discipline / craft.
- **Slash commands:** `/fable` (force the full protocol), `/gauntlet` (adversarial
  self-review on demand), `/fable-eval` (administer or grade evals).
- **`hooks/hooks.json`** — the every-turn reminder (INSTALL.md Layer 2) now ships in
  the plugin itself; plugin installs get it automatically.
- **`portable/fable-kernel.md`** — the protocol compressed to ~5 KB for any system
  prompt: claude.ai Projects, Agent SDK, other harnesses.

### Changed
- All four domain skills now point to their exemplar banks (description + closing
  section).
- README and INSTALL updated for the new components; plugin version 0.2.0 → 0.3.0.

## 0.2.0 — 2026-07-06

- Five skills: fable-core (the 8-phase protocol), fable-code, fable-design,
  fable-writing, fable-architecture — each with rubric and named anti-pattern catalog.
- fable-critic agent: independent adversarial review with a 7-candidate quota and
  SHIP / FIX-FIRST / RETHINK verdicts.
- Plugin + marketplace manifests (one-command install), INSTALL.md with the 4-layer
  enforcement model and smoke tests, first exemplar bank (code, 3 exemplars).

## 0.1.0 — 2026-07-06

- Project founded: README stating the thesis — method, taste, and criteria transfer
  through binding procedure, recognition rubrics, named anti-patterns, and verified
  behavior; skills-based architecture chosen over API-centric design.
