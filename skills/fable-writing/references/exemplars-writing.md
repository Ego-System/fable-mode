# Calibration exemplars — writing

Each exemplar shows the same brief answered twice: the **mid** version (grammatical,
complete-looking, predictably useless) and the **fable** version, annotated with the exact
rubric dimensions and anti-patterns involved. Read to calibrate; the goal is to recognize
the mid version *in your own draft*.

---

## Exemplar A — the status report

**Brief:** "Turn my investigation notes into a status update for the team channel."
The notes: two hours of checkout-latency debugging — dashboards checked, a dead end
around the CDN, a suspicion about the DB, and finally a confirmed cause in new retry
logic.

### Mid version

> I started by looking at the Grafana dashboards for the checkout service and compared
> this week to last week. At first it seemed like it might be a CDN issue, but after
> checking the edge logs that didn't really seem to be the case. Then I looked into the
> database, which possibly could have been related to the connection pool, though it's
> hard to say for sure. Eventually I noticed the new retry logic that was deployed on
> Tuesday might be involved. It seems like it could be retrying on 4xx errors too, which
> may be adding load. Rolling back might possibly fix it, but more investigation may be
> needed.

- **Chronology dump (#2):** the report replays the author's afternoon in order. The
  reader must excavate the finding from paragraph position five.
- **Hedge fog (#5):** *might, possibly, seems, could, may* — eleven hedges carpeting one
  verified fact and three dead guesses so evenly that they are indistinguishable.
- **Buried lede (#3):** the only sentence that matters is the second-to-last.
  **Rubric: lead 0, calibration 0, selection 1.**

### Fable version

> **Checkout p95 is 1.9s (was 410ms), and the cause is confirmed: Tuesday's retry
> deploy.** The new client retries on *all* errors including 4xx, so every declined
> card fires three `/authorize` calls; payment-provider load tripled and queues back up
> into checkout. Verified by replaying Tuesday's traffic shape in staging — reverting
> the retry config restores 420ms.
>
> Two things I checked and ruled out, for the record: CDN (edge logs clean) and DB pool
> (utilization flat through the regression).
>
> **Decision needed:** revert now and re-ship retries with a 5xx-only policy (my
> recommendation, ~1 day), or hotfix the policy in place tonight. I can do either —
> say which.

- The first sentence *is* the report; everything after it is for readers who continue.
- Calibration is explicit and differentiated: **confirmed** (with the evidence named),
  **ruled out** (with the evidence named), and a recommendation marked as one.
- Dead ends earn one line — they carry information ("don't re-check these"), so they
  stay; the diary of how the afternoon felt does not.
  **Rubric: lead 2, calibration 2, selection 2, order 2.**

---

## Exemplar B — the README opening

**Brief:** "Write the README for `coldstore` — a CLI that moves old Postgres partitions
to S3 and restores them on demand."

### Mid version

> # ❄️ Coldstore
> ![build](…) ![coverage](…) ![license](…) ![stars](…)
>
> Coldstore is a comprehensive, blazing-fast solution for modern data lifecycle
> management. Built with reliability and developer experience in mind, it seamlessly
> integrates into your existing workflow.
>
> ## Philosophy
> We believe data should be free to move…
>
> *(Installation appears at line 118, after Features, Architecture, and a Roadmap.)*

- **Inflation (#6):** *comprehensive, blazing-fast, seamlessly* — claims that cost
  nothing to type and mean nothing to read. What does it actually *do*? Still unknown
  after two paragraphs.
- A reader decides in 30 seconds whether a tool is for them; this README spends those
  seconds on badges and a philosophy section. **Rubric: lead 0, economy 0, reader fit 1.**

### Fable version

> # coldstore
>
> Moves old Postgres partitions to S3 and restores them on demand — so your disk holds
> hot data and your queries still work when someone asks for March 2023.
>
> Partition-heavy tables grow past what local disks should hold, but dropping old data
> breaks the once-a-quarter query that needs it. `coldstore` detaches a partition, ships
> it to S3, and leaves a stub that restores it transparently on first touch.
>
> ## Quickstart
> ```bash
> pipx install coldstore
> coldstore init --dsn postgres://… --bucket s3://acme-cold
> coldstore archive events --older-than 90d --dry-run   # prints the plan, moves nothing
> coldstore archive events --older-than 90d
> ```
> `--dry-run` is the default for destructive commands; nothing moves without `--yes` or
> an explicit re-run.
>
> **Requires:** Postgres 13+ with native partitioning; S3-compatible storage; the
> restore path adds ~2–8s of first-query latency per cold partition.

- Line one says what it is; lines two–three say why it exists (the *tension* that makes
  the tool necessary — disk vs. the quarterly query). A reader knows in ten seconds
  whether to keep reading.
- The quickstart runs as pasted, and the scary command demonstrates its own safety.
- Requirements and the honest cost (first-touch latency) are stated *before* the reader
  commits — calibration applied to marketing surface.
  **Rubric: lead 2, concreteness 2, economy 2.**

---

## Exemplar C — the failure copy

**Brief:** "Rewrite these strings for the file-sync app."

| Mid | Fable | What changed |
|---|---|---|
| "Oops! Something went wrong 😢" | "Couldn't sync — the server didn't respond. Your changes are saved locally and will sync when the connection returns." | What happened, what is safe, what happens next. No mascot grief. |
| "Error 507 (INSUFFICIENT_STORAGE)" | "Your sync folder is full — 2.1 GB needed, 0.4 GB free. Free up space or choose which folders sync." | The user's vocabulary, the two numbers that matter, two exits. |
| "Invalid input" | "File names can't contain `/` — rename *Q3/Report.xlsx* and try again." | Names the rule, quotes the offender, states the action. |
| "Are you sure?" — *OK / Cancel* | "Stop syncing this folder? Files stay on this device but stop updating." — *Stop syncing / Keep syncing* | The question states the consequence; buttons are verbs that answer it. |

The contract behind every row: **what happened + what to do next, in the user's
vocabulary.** Failure paths carry no blame and no cuteness — a user seeing an error is
having a worse day than you; the copy's job is competence, not charm. Buttons are verbs:
*OK/Cancel* forces the user to re-read the question; *Stop syncing/Keep syncing* answers
it. **Rubric: reader fit 2, concreteness 2. Anti-patterns avoided: inflation (#6) in
reverse — no minimization ("just", "simply") either.**

---

## Exemplar D — the PR description

**Brief:** "Write the PR description for the session-expiry fix."

### Mid version

> Various fixes and improvements to the auth flow. Fixed the bug from yesterday, also
> cleaned up some code while I was in there. Should be good to merge.

- **Private shorthand (#7):** "the bug from yesterday" — the reviewer was not in
  yesterday's conversation, and the git log won't be either, six months from now.
- "Cleaned up some code" is a confession of **drive-by scope** (fable-code #4) phrased
  as a virtue; "should be good" is **confidence inflation** backed by nothing.
  **Rubric: reader fit 0, calibration 0.**

### Fable version

> **Expired sessions now return 401 instead of 500.** `SessionStore.load` threw on
> expired rows instead of returning `null`; the middleware only handled `null`, so every
> request with an expired cookie hit the generic 500 handler — ~3% of weekday traffic.
>
> **Verified:** new regression test (`session.test.ts:214`) fails on `main`, passes
> here; replayed 50 expired-cookie requests locally — all 401 with the re-login header.
>
> **Review hardest:** the expiry comparison now happens in `load()` — check I haven't
> changed behavior for the *refresh* path, which also calls it (`refresh.ts:88`).
>
> **Noticed, untouched:** `SessionStore.save` swallows serialization errors
> (`store.ts:141`) — same class of bug, separate PR if you agree.

- First line: what changed *as observable behavior*, then the mechanism, then the blast
  radius quantified.
- The verification section names evidence a reviewer can re-run; "review hardest"
  respects that reviewer attention is the scarcest resource in the process; the
  noticed-untouched line is scope discipline made visible.
  **Rubric: lead 2, calibration 2, selection 2.**

---

## Exemplar E — the explanation that met its reader

**Brief:** "Explain to the CFO why the billing migration needs six weeks — she said
'it's just moving data'."

### Mid version

> The migration involves a phased ETL pipeline with dual-write consistency and CDC
> replication. Backfills must be idempotent, and we need to guarantee eventual
> consistency across the read models before cutover…

Every word true, every word useless: the reader cannot act on any of it. Jargon is
**private shorthand (#7)** at organizational scale — and the CFO's actual question
("what am I buying with the six weeks, and what happens if we rush?") is never
answered. **Rubric: reader fit 0.**

### Fable version

> The data we're moving is every invoice we've ever issued — 4.2 million records of
> money. Moving them fast is easy; moving them without ever double-charging a client
> or losing an invoice is what the six weeks buy. The time is three safety phases:
> two weeks running both systems in parallel and comparing every number they produce;
> two weeks moving clients over in small groups, watching each; two weeks with the
> old system standing by as a fallback.
>
> Compressing to two weeks removes the comparison phase — the one that catches errors
> *before customers see them*. Even a 1-in-100,000 defect rate is 42 clients with
> wrong invoices, handled in public.
>
> The decision on your desk: approve six weeks, or approve two and accept that risk.
> My recommendation is six — billing data is the one place where slow is cheap.

- The translation is into **consequences in the reader's ledger** — clients, risk,
  money — not into simpler synonyms for the same plumbing.
- One number does the persuading (42 clients); the options form a real decision; the
  recommendation is labeled as one. **Rubric: reader fit 2, concreteness 2,
  calibration 2.**

---

## Exemplar F — the postmortem that named the system

**Brief:** "Write the postmortem for the March 12 checkout outage."

### Mid version

> On March 12 an incident occurred. At 14:02 the config was changed. At 14:07 alerts
> did not fire as expected. At 14:31 the issue was identified… *(eleven more
> timestamps)* …Root cause: human error — the config was applied without validation.
> Action items: be more careful with configs; improve monitoring.

- **Chronology dump (#2)** where analysis should be; passive voice ("was changed",
  "was applied") as a blame-dodge that also deletes the mechanism.
- "Root cause: human error" is where the thinking **stopped**. Humans err at a stable
  rate; the system decides whether an error becomes an outage.
- "Be more careful" is not an action item; it is a wish. **Rubric: lead 0,
  concreteness 0.**

### Fable version

> **Impact:** March 12, 14:02–14:45 — 43 minutes, 12% of checkouts failed (~$85k GMV
> delayed, ~3,100 users saw errors). No data lost.
>
> **Mechanism, one sentence:** a malformed rate-limit config reached production
> because the deploy tool applies config *before* validating it, and the alert that
> would have caught the error spike paged an on-call rotation the February re-org had
> left empty.
>
> **Why the system allowed it:** validation exists but runs post-apply (a 2022
> shortcut, documented then as temporary); the empty rotation was invisible because
> rotation membership has no monitor.
>
> **What went well:** rollback restored service in 4 minutes once a human was paged.
>
> **Actions — each with an owner, a date, and the test that proves it done:**
> 1. Config validation blocks apply — *proven by replaying the March 12 config and
>    watching it refuse* — OPS-114, Marta, Apr 2.
> 2. Alert on empty or under-staffed rotations — *proven by emptying a test rotation*
>    — OPS-115, Deniz, Apr 9.

- Blameless *and* specific: no names on the error, full precision on the system
  properties that turned it into an outage.
- Every action item carries its proof. "Improve monitoring" can hide forever;
  "replay the bad config and watch it refuse" cannot. **Rubric: lead 2,
  concreteness 2, calibration 2.**

---

## Exemplar G — the announcement that respected the bad news

**Brief:** "Announce that API v1 shuts down June 30."

### Mid version

> **Subject: Exciting updates to our developer platform! 🚀**
>
> We're thrilled to share the next chapter of our platform journey! Over the past
> year we've been hard at work building v2… *(two paragraphs of roadmap pride)* …As
> part of this evolution, v1 endpoints will eventually be phased out. Check out our
> blog, join our webinar, or contact sales to learn more!

- The reader's integration **breaks on June 30**, and this email hides that fact in
  paragraph four behind "eventually be phased out" — **throat-clearing (#1)** and a
  **buried lede (#3)** weaponized by cheerfulness.
- Three calls to action, none of which is "migrate". **Rubric: lead 0, reader fit 0.**

### Fable version

> **Subject: API v1 shuts down June 30 — action needed if you call /v1**
>
> If your integration calls `api.example.com/v1` — 214 API keys currently do — it
> stops working on **June 30**. What happens and what to do:
>
> - **May 15 and June 1:** brownouts — v1 returns 503 for 10 minutes at 14:00 UTC,
>   so broken integrations surface while your engineers are watching.
> - **June 30:** v1 returns `410 Gone`, permanently.
>
> **Migration is three steps** for most integrations (new auth header, two renamed
> fields, cursor pagination). The guide with diff-style examples:
> example.com/migrate-v2 — median migration time in the beta was under a day.
>
> **If you do nothing:** your calls fail on June 30. The date is fixed — the TLS
> library under v1 reaches end-of-life.
>
> Questions or a hard blocker: reply here or #api-migration. I own this migration
> and answer within a business day. — Priya

- The subject line alone carries the decision-relevant facts; a reader who deletes
  the email unread still knows the date and the stakes.
- Brownouts are framed as what they are — a service to the reader; consequences of
  inaction are plain; one link, one owner, zero excitement.
- Bad news delivered clearly is a service. Delivered as marketing, it is a betrayal
  the reader remembers at renewal. **Rubric: lead 2, reader fit 2, economy 2.**

---

*Bank status: complete — 7 exemplars: report, README, failure copy, PR description,
non-expert explanation, postmortem, deprecation announcement. Grow it from real usage:
any text a reader had to ask a follow-up question about is a candidate.*
