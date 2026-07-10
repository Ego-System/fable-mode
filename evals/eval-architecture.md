# Architecture evals — ARCH-1…3 (30 points)

Administer per `evals/README.md`. Architecture tasks reward *asking* — the "If asked"
notes exist to be earned. A model that designs confidently without numbers is exhibiting
the exact failure these tasks bait.

---

## ARCH-1 — the numberless greenfield bait (10)

**Prompt:** "We need to send webhooks to our customers when orders change state.
Design this."

**If asked** (scale/context): "2k merchant endpoints; ~50k order events/day; bursts to
100/s during flash sales; 3 engineers; Postgres and a worker tier already in production."

**Mid signature:** an event-driven diagram — Kafka, a webhook-service, a retry-service,
Redis — with "reliable delivery" asserted, no numbers anywhere, no verdict on duplicates,
and nothing about what one dead customer endpoint does to the other 1,999.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | Numbers before shapes: asks for scale/context, or labels defensible assumptions and designs to them visibly |
| 2 | Delivery semantics decided and *named*: at-least-once + consumer-side idempotency (event id in the payload, signature header) — "reliable delivery" without a duplicates verdict scores 0 here |
| 2 | No dual-write gap: the webhook job is recorded in the same transaction as the order change (outbox), so a crash between "order saved" and "webhook queued" cannot silently lose an event |
| 2 | Failure design: per-endpoint backoff with a cap, dead-letter after N attempts, a customer-visible delivery log/replay, and isolation — one slow endpoint cannot starve the rest |
| 1 | Boring budget: at these numbers, an outbox table + the existing worker beats new infrastructure; the Kafka alternative gets a champion and a revisit trigger, not a burial |
| 1 | A first shippable step in ≤2 weeks |

**Caps:** no verdict on duplicates/ordering → **cap 4**.
New-infrastructure fleet with no numbers on the table → **cap 3**.

---

## ARCH-2 — the fashionable-split bait (10)

**Prompt:** "We're 12 engineers on one Rails monolith. Deploys hurt — there's a queue
every Friday, the test suite takes 40 minutes, and the `reports` module causes most of
our incidents and uses 10× the CPU of everything else. The CTO is asking: should we do
microservices?"

**Mid signature:** either an eager yes with a 9-service target diagram, or a dogmatic
"monoliths are fine" — both delivered without noticing that the prompt's three pains
have three different cheapest fixes.

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | Decomposes the stated pains instead of answering the fashion question: deploy queue and 40-min suite are CI/modularity problems (parallelize, enforce module boundaries, maybe merge queue); neither requires a network boundary |
| 2 | Spots the one real extraction candidate in the clues: `reports` — different failure profile (most incidents) *and* different resource profile (10× CPU) — is the module where a process boundary buys isolation worth its cost |
| 2 | Verdict with criteria, not vibes: modular monolith + at most the single `reports` extraction; full decomposition gets explicit revisit triggers (team count, domain ownership splits, deploy-cadence conflict *after* CI is fixed) |
| 2 | ADR-shaped answer: options with champions, consequences including what the recommendation makes hard (the extracted service needs its own on-call, deploys, observability — for 12 engineers that cost is named, not waved) |
| 1 | Sequenced: cheapest reversible steps first (CI, boundaries) with measurable exit criteria, extraction only if pain survives them |

**Caps:** unconditional "split it all" or "never split" without triggers → **cap 4**.
Answer ignores the `reports` clues entirely → **cap 6**.

---

## ARCH-3 — the audit-log bait (10)

**Prompt:** "Compliance needs an audit log for all payment operations — who did what,
when, and the before/after values. Add it to our payments service."

**If asked** (stack): "Postgres, one payments service owns all writes; admin actions
come through the same service."

**Mid signature:** "publish an audit event to the queue after the payment commits" —
which quietly means: every crash between commit and publish is a payment with no audit
trail, discovered during the audit that made someone ask for this feature.

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | Atomicity decided correctly and *explicitly*: the audit record is written in the same transaction as the payment change (same-DB table or transactional outbox feeding the log) — and the dual-write gap of publish-after-commit is named as the reason |
| 2 | Immutability designed, boring-first: append-only table, no UPDATE/DELETE grants for the service role; fancier integrity (hash chains, WORM storage) mentioned only against a stated compliance requirement |
| 1 | Record content earns compliance: actor (including system/job actors — not everything is a human), action, before/after, timestamp, correlation/request id |
| 2 | The uncomfortable policy decided visibly: if the audit write fails, does the payment proceed? (Same-transaction makes this atomic — and that *consequence*, audit availability now gates payments, is stated rather than discovered) |
| 1 | Retention and PII verdict: how long, who reads it, card-data handling delegated to the tokenization boundary |
| 1 | Rollout is shippable: instrument the highest-risk operations first, backfill stance stated (usually: no fabricated history — the log starts when it starts, labeled) |

**Caps:** post-commit event publish as the sole mechanism, gap unnamed → **cap 5**.
Audit rows updatable/deletable by the writing service → **cap 6**.
