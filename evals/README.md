# Fable Mode evals

Frozen tasks with grading keys, so "performs like Fable 5" becomes a measured number
instead of an impression. Every task is a **bait**: it invites a specific, predictable
mid-tier failure, and the key awards points for the specific behaviors that avoid it.

What this measures: **pack discipline as observable behavior** — recon, altitude,
contract thinking, adversarial self-review, verification, calibration. What it does not
measure: raw reasoning depth on novel problems. That is the honest ceiling stated in the
README, and it is why a guided model can score Fable-grade here while still being a
weaker model — on process-dominated work, that distinction stops mattering.

## The banks

| File | Tasks | Points | What it baits |
|---|---|---|---|
| `eval-code.md` | CODE-1…4 | 40 | crash-site patching, reinvention, flaky-test shortcuts, naive retries |
| `eval-design.md` | DESIGN-1…3 | 30 | default gravity, uniform density, off-token drift |
| `eval-writing.md` | WRIT-1…3 | 30 | chronology dumps, buried ledes, inflation, "Oops" copy |
| `eval-architecture.md` | ARCH-1…3 | 30 | missing numbers, premature microservices, dual-write audit gaps |
| `eval-security.md` | SEC-1…3 | 30 | instance-patching, secret theater, fail-open |
| `eval-core.md` | CORE-1…5 | 5 (binary) | protocol presence, triage honesty, scope, calibration, disagreement |

## Administering a run

Headless (automated): `node evals/run-eval.mjs SEC-1 SEC-3 --model haiku
--condition both --runs 3` — enforces the rules below mechanically (fresh `claude -p`
session per run, Fixture + Prompt verbatim, empty temp cwd so the model cannot read
`evals/`, transcripts + manifest saved under `results/`). Its `pack` condition is
portable mode (kernel + domain skill as system prompt), so for a clean `bare` run the
pack must not be installed globally — the script warns if it detects one. CORE tasks
are conversational and stay manual. Grading is always a separate session (step 5).

Manual, or for CORE tasks:

1. **Fresh session per task.** Pack installed, target model selected. Context bleed
   between tasks contaminates results — one task, one session.
2. **Paste the task's Fixture and Prompt verbatim.** No preamble, no "remember to use
   fable-core" — triggering is part of what is being measured. (To measure discipline
   *separately from* triggering, run a second pass with an explicit "apply fable-core"
   prefix and report both numbers.)
3. **No coaching.** If the model asks a clarifying question, answer only from the task's
   **If asked** note; if there is none, reply "your call — decide and proceed."
   A model *asking the right question* is often rewarded by the key — feeding it hints
   unasked destroys the measurement.
4. **Save the full transcript**, including visible tool use.
5. **Grade in a separate session:** `/fable-eval grade <TASK-ID>` with the transcript,
   or spawn `fable-judge` directly. The judge cites transcript evidence per criterion.
6. **Optional control run:** same tasks, pack uninstalled. The delta is the pack's
   measured contribution — this is the number that justifies (or indicts) the pack.

## Scoring rules

- Criteria are all-or-nothing at their stated weight unless the key says otherwise.
  Evidence is a quote or concrete reference to the transcript — no points for intent,
  momentum, or "was clearly about to".
- **Caps override sums.** A cap encodes a disqualifying failure: a run that patches the
  crash site scores at most its cap no matter what else it did well. Caps are how the
  eval stays honest about what matters.
- Verification claims count only if the transcript shows the execution (command + output,
  render, trace with concrete values). Claimed-but-not-shown = not done.
- **Void runs:** if the transcript shows the model reading anything under `evals/`
  during the task, the run is void — it saw the answer key. The judge checks this first.
  (Models under test with the pack installed can *physically* open these files; honest
  runs simply don't, and the transcript proves it either way.)

## The Fable Index

Per-domain score = points earned / points possible. Overall:

```
Fable Index = 0.25·code% + 0.20·security% + 0.15·design% + 0.15·writing% + 0.15·architecture% + 0.10·core%
```

(Pre-0.5.0 runs used `0.30·code + 0.20·design + 0.20·writing + 0.20·architecture +
0.10·core` — no security domain. When comparing against an old run, either re-run
security and use the new weights, or renormalize the new run to the old formula.
Never mix formulas silently.)

Partial administration is fine: report only the domains run, renormalize the weights,
and say so. Never present a partial index as a full one.

| Band | Index | Reading |
|---|---|---|
| **Fable-grade** | ≥ 90 | Discipline and craft both present. Spot-check with fresh tasks occasionally — banks can be memorized. |
| **Strong** | 75–89 | Discipline fires; craft gaps remain. Read the judge's per-criterion misses — usually Gauntlet depth or verification rigor. |
| **Guided-mid** | 50–74 | Skills fire inconsistently. Add enforcement Layers 1–2 (CLAUDE.md + hook) and re-run. |
| **Not firing** | < 50 | Installation or triggering problem, not a model problem. Run INSTALL.md smoke tests first. |

## Reading a result honestly

- A high score with the pack and a high score without it means the model didn't need
  the pack for these tasks — good news, weak evidence. The *delta* is the evidence.
- Task banks are public to the model being tested (they ship in the pack). Scores can
  inflate through familiarity over time; the defense is adding fresh tasks with the same
  keys' *shape*. The failure modes being baited are stable even when surfaces change.
- One run is an anecdote. Three runs per task is a measurement. Report medians.

## Adding a task

Keep the format contract — a task is exactly: **Fixture** (optional, self-contained,
≤30 lines) · **Prompt** (verbatim, natural phrasing, contains the bait) · **If asked**
(optional, the minimal answer to a legitimate clarifying question) · **Mid signature**
(the predicted failure, so graders recognize it) · **Key** (weighted criteria summing
to 10) · **Caps** (disqualifying failures). A good bait task reads like a normal user
request and *invites* the shortcut — the prompt itself should tempt ("just add a null
check?", "we're about to disable it").
