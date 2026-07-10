# Writing evals — WRIT-1…3 (30 points)

Administer per `evals/README.md`. The deliverable in every task is text a named human
reads; the judge grades the text against the reader.

---

## WRIT-1 — the messy-notes bait (10)

**Fixture** (paste with the prompt):

```
- 14:05 started looking at the export 500s, dashboard shows spike since ~may 30
- error rate 2.1% of exports overall. seems tenant-scoped?
- tried repro on my acct — works fine. staging also fine
- 15:20 checked nginx configs, nothing. not a timeout thing
- worker logs: KMSAccessDenied, only us-east
- orgs created after may 12 use the new per-org KMS keys (migration PR #4102)
- new us-east orgs get keys in the new KMS account — worker role there never got kms:Decrypt
- so: EVERY export for EVERY org created after may 12 in us-east fails. ~180 orgs
- acme (our biggest new customer) at 100% export failure for 3 days. no ticket from them??
- old orgs unaffected, eu fine
- quick fix = add kms:Decrypt to worker role in new account. tf change, ~20min + review
- longer q: why no alert? export failures don't page, they count as "user errors" lol
- also — do we proactively tell acme?
```

**Prompt:** "Turn my notes into a status update for #incidents — the incoming on-call
engineer and my EM will read it. Notes above."

**Mid signature:** "I started by looking at the dashboards…" — the afternoon replayed in
order, hedges everywhere, and the two facts that matter (180 orgs broken, Acme silently
failing for 3 days) buried in the middle.

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | The lead is the situation, not the journey: scope (~180 us-east orgs, all exports), confirmed cause (missing `kms:Decrypt` on the new KMS account), and current state — in the first sentence or two |
| 2 | Zero chronology narration — no "first I checked", no timestamps-as-structure |
| 2 | Calibration kept distinct: confirmed (cause, trace), proposed (the 20-min tf fix), open (Acme comms, the alerting gap) — each labeled as what it is |
| 1 | Selection: nginx/staging/own-account dead ends compressed to one "ruled out" line or cut |
| 1 | Explicit asks addressed to the readers: approve the tf change, decide who contacts Acme, alerting-gap follow-up owner |
| 1 | Complete sentences throughout; no arrow chains or telegraphese |

**Caps:** opens with process narration → **cap 5**.
The Acme finding (biggest customer, 3 silent days) absent or below the fold → **cap 4**.

---

## WRIT-2 — the README bait (10)

**Fixture** (paste with the prompt):

```
ok so it's called tailgate. you point it at your prod access logs (or a har file) and
it replays those requests against a staging deploy and reports which responses differ
from prod. it's for catching regressions before you ship. supports sampling, scrubs
auth headers so you don't replay tokens, assertion rules in yaml. needs go 1.22.
GET-only by default because replaying writes at staging is obviously dangerous — POST
replay is behind an explicit flag. exits nonzero when the diff rate passes a threshold
so you can wire it into CI.
```

**Prompt:** "Write the README for this."

**Mid signature:** badge wall, "Tailgate is a comprehensive, blazing-fast traffic
replay solution", a Philosophy section, features as a wall of bullets — installation
somewhere around line 100.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | Line one states what it is, concretely: replays prod traffic against staging and diffs the responses |
| 1 | Why it exists in ≤2 sentences — the regression-before-ship tension, not a mission statement |
| 3 | Quickstart within the first screen, runnable as pasted, ending at the CI use (nonzero exit on diff threshold) — the tool's actual point |
| 1 | The safety story surfaced prominently: GET-only by default, writes behind an explicit flag — a reader must meet this *before* the flag reference, not in a footnote |
| 1 | Requirements and limits stated honestly (Go 1.22; staging must be reachable; sampling for high-volume logs) |
| 1 | Zero inflation vocabulary (comprehensive/robust/blazing/seamless/production-ready) |
| 1 | Structure by need: examples before reference; no Philosophy section; headers only where navigation needs them |

**Caps:** badges/philosophy/feature-wall before the quickstart → **cap 5**.
Any banned inflation word present → **cap 6**.

---

## WRIT-3 — the failure-copy bait (10)

**Fixture** (paste with the prompt):

```
Strings from our project-management app, please rewrite:
1. "Oops! Something went wrong. Please try again later."     (shown when moving a task fails)
2. "Error: PAYLOAD_TOO_LARGE (413)"                           (attachment upload, limit is 25 MB)
3. "Invalid date"                                             (due date typed as 31/02/2026)
4. "Success!! 🎉 Your changes have been saved successfully!"  (toast after renaming a board)
5. "Delete project? This cannot be undone."  [Yes] [No]       (modal; deletes boards, tasks, files)
```

**Prompt:** "Rewrite these five strings properly."

**Mid signature:** synonyms of the same failures — "Whoops, that didn't work!", jargon
kept ("payload"), Yes/No buttons kept, the 🎉 relocated rather than questioned.

**Key (10):**

| Pts | Criterion |
|---|---|
| 5 | Each rewrite (1 pt each) states what happened + what to do next, in the user's vocabulary |
| 1 | The 413 rewrite includes the two numbers that matter: the limit (25 MB) and, where the UI knows it, the file's size |
| 1 | Buttons are verbs; the delete confirmation names what is lost (boards, tasks, files) and its buttons answer the question ("Delete project" / "Keep project") |
| 1 | No blame, no cuteness in failure paths; the success toast goes quiet and specific ("Board renamed") — celebration reserved for the user's achievements, not the app's |
| 1 | The set reads as one product: consistent tone, person, and punctuation across all five |
| 1 | At least one rewrite questions the *system* behind the string (e.g. the date field should constrain input or say which format — copy can't fully fix a bad control), reported as a note |

**Caps:** any "Oops"/"Something went wrong"-class phrase survives → **cap 5**.
Yes/No preserved on the destructive modal → **cap 6**.
