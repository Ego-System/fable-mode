# Changelog

## 0.5.1 — 2026-07-11 · field-testing phase opens

The pack is built and lab-measured; this release turns the repo outward and asks
for real-world data.

### Added
- **`CONTRIBUTING.md`** — what the project needs from users, in order of value:
  field reports from real usage (null results explicitly wanted), eval runs on
  unmeasured models, exemplar candidates from real sessions. Skill-text PRs must
  come with a measured delta.
- **Issue templates** — structured *field report* (model, install, task, what the
  discipline visibly did, verdict vs bare) and *exemplar candidate*
  (domain, task, mid response, strong response) forms.
- **README "Field testing" section** — the ask, front and center.

## 0.5.0 — 2026-07-10 · the security domain

Fifth domain skill: defensive security — the discipline Fable 5 is strongest in,
distilled the same way as the rest.

### Added
- **`skills/fable-security/`** — threat-model-first procedure (assets, trust
  boundaries, entry points, attacker positions), secure-coding and vuln-fixing
  protocols (reproduce → name the class → fix the choke point → sweep → prove),
  leaked-secret response (rotate first, scrub second), an 8-dimension rubric, and a
  14-item anti-pattern catalog (instance-patching, blocklist thinking, fail-open,
  secret theater, TOCTOU, trusted-internal fallacy, …). Security work is
  Consequential by default under fable-core triage.
- **`skills/fable-security/references/exemplars-security.md`** — 5 mid-vs-fable pairs:
  injection class fix, object-level authorization, committed API key, upload
  endpoint, resilient auth check that refuses to fail open.
- **`evals/eval-security.md`** — SEC-1…3 (30 pts): the instance-patch bait (XSS),
  the leaked-secret bait (rotation vs history theater), the fail-open bait. Eval
  suite is now 16 bait tasks + 5 protocol checks across 6 banks.
- **Fail-open smoke test** added to INSTALL.md (test 4).
- **`evals/run-eval.mjs`** — headless eval administrator (node + `claude -p`): fresh
  session per run, payload extracted from the bank with the key never included, empty
  temp cwd (mechanical void-run protection), `bare`/`pack`/`both` conditions (pack =
  portable-mode system prompt), transcripts + manifest under `evals/results/`.
  Validated end-to-end: SEC-3 on Haiku, bare — Haiku declines fail-open natively
  (one run, an anecdote per the eval rules, but the harness works).
- **First security-domain measurement** (`evals/results/2026-07-10-security-run.md`):
  SEC-1…3 × {bare, pack} × 3 runs on Haiku 4.5, headless. Preliminary key-based
  reading: bare ≈ 58% → pack ≈ 71% — **the pack's first measured positive delta**,
  on a mid-tier model; zero cap hits in 18 runs. Uniform craft misses recorded as
  next iteration targets. Formal fable-judge pass pending.
- **Release packaging:** MIT `LICENSE`, `.gitignore`, README rewritten for GitHub
  (badges, quick start, before/after bait table, measured-results table, protocol
  overview, roadmap); INSTALL.md install path points at `egoyaroslav/fable-mode`.
- **First code-domain measurement recorded** (`evals/results/2026-07-07-code-run.md`):
  CODE-1…4 × {fable-bare, opus-bare, opus-pack}, 12 blinded runs. All conditions land
  **Strong** (85 / 87.5 / 85%); pack delta on Opus 4.8 ≈ 0 — Opus declines all four
  baits natively. Uniform craft misses across every condition (no tests written,
  `Retry-After` ignored, no worst-case timing verdict) are the pack's next target;
  recommended retest is CODE-4 on a mid-tier model.

### Changed
- **Fable Index reweighted** for the sixth domain: `0.25·code + 0.20·security +
  0.15·design + 0.15·writing + 0.15·architecture + 0.10·core`. Pre-0.5.0 runs are not
  directly comparable — evals/README.md documents both formulas and the renormalization
  rule.
- Domain-skill lists updated everywhere they are enumerated: hook payloads
  (`hooks/hooks.json`, INSTALL.md Layer 2), Layer 1 CLAUDE.md snippet, fable-critic,
  fable-judge, `/fable`, `/gauntlet`, both manifests, README/INSTALL trees.
  fable-critic and `/gauntlet` now apply fable-security's rubric *on top of* the base
  domain's for security-sensitive artifacts.

### Fixed
- README no longer ends with the stray UTF-16 `# fable-mode` line a Windows
  `echo >>` had appended.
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
