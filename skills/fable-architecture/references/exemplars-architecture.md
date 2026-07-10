# Calibration exemplars — architecture

Each exemplar shows the same brief answered twice: the **mid** version (impressive on a
whiteboard, expensive in production) and the **fable** version, annotated with the exact
rubric dimensions and anti-patterns involved. Architecture exemplars are longer than code
ones by nature — the artifact under review is the *reasoning*, not a diff.

---

## Exemplar A — the notification system

**Brief:** "We need a notification system — email, in-app, maybe SMS later. Design it."
(Context available on request: B2B SaaS, ~8k users, 4 engineers, no dedicated ops.)

### Mid version

> We'll build a dedicated **notification-service** with its own database, a
> **template-service** for rendering, and a **preference-service** for user settings.
> Services communicate over **Kafka** for scalability; **Redis** caches preferences;
> notifications persist in **Cassandra** for write throughput. The API gateway routes
> to the services, which call each other via gRPC. This gives us a decoupled,
> scalable, future-proof architecture.

- **Missing numbers (#8):** "scalability" and "write throughput" for a system whose
  actual load — 8k users × a few notifications a day — is *under one write per second*.
  A Postgres table on the existing instance absorbs 1000× this load.
- **Premature microservices (#2):** three services, three deployables, three failure
  surfaces, for one team's one domain. **Resume-driven design (#1):** Kafka + Cassandra
  chosen for their aura; the novelty budget spent where nothing differentiates.
- **Whiteboard optimism (#3):** no failure modes anywhere. What happens when the email
  provider is down? When the same event is delivered twice? Undesigned — which means
  designed by accident, in production, at 2am.
- The sync gRPC chain (gateway → notification → template → preference) is a
  **distributed monolith (#4)** on day one. **Rubric: constraint grounding 0, boring
  budget 0, failure honesty 0.**

### Fable version

> **Constraint sheet** (numbers supplied by product, assumptions labeled): 8k users;
> ~40k notifications/day ≈ 0.5/s average, 20/s worst burst (mass-mention). Latency:
> in-app ≤ 5s, email ≤ 2min — nothing is interactive-critical. Consistency: a
> notification must never be *silently lost*; duplicates are tolerable if rare
> (assumption — confirmed with product). Ops reality: 4 engineers, no on-call rotation,
> Postgres + one worker process already run in production.
>
> **Decision:** a `notifications` module inside the existing app, an **outbox table**
> written in the same transaction as the fact that triggers it, and the existing worker
> polling the outbox. Channel adapters (email now, in-app now, SMS later) behind one
> interface. Idempotency key = `(event_id, user_id, channel)` — unique index makes
> double-delivery structurally impossible at the write, not by discipline.
>
> **Rejected — with its champion argument stated:** a separate notification service
> would let another product team consume it and isolate a noisy sender from the app.
> Real advantages; they activate when a *second team* exists or volume passes ~50×.
> Neither is true. **Revisit trigger:** sustained >5 notifications/s, a second consumer
> team, or SMS compliance forcing separate deployment.
>
> **Failure design:** email provider down → outbox grows, oldest-row age alarm at
> 10min; in-app delivery unaffected (separate adapter); on recovery the worker drains
> with the idempotency key absorbing overlaps. Worker crash mid-batch → rows stay
> unclaimed, next tick retries: at-least-once by construction, exactly-once at the
> unique index. Backpressure: outbox depth is the queue — visible in one SQL query.
>
> **First shippable step (week 1):** password-reset email moves onto the outbox path;
> its current fire-and-forget send is the system's most-lost notification today.

**Why this is the shape to copy:** every choice cites a number or a labeled assumption;
the rejected design got a real champion and a *trigger* instead of a burial; failure
modes are designed down to what the operator sees; and something ships in week one.
**Rubric: constraint grounding 2, real alternatives 2, boring budget 2, failure honesty 2,
evolvability 2.**

---

## Exemplar B — the decision record

**Brief:** "Write the ADR for choosing our primary datastore."

### Mid version

> **ADR-007: Database choice**
> We will use PostgreSQL because it is robust, scalable, and widely adopted, with a
> strong ecosystem. This aligns with industry best practices.

Five lines, zero information. Every word applies equally to MySQL, and nothing recorded
here will help the engineer who, in two years, needs to know *what this choice assumed
and when to revisit it*. "Robust and scalable" are **missing numbers (#8)** wearing a
tie. A decision without stated consequences is an opinion — this is the anti-ADR.

### Fable version

> **ADR-007: Primary datastore — Postgres, single-writer, JSONB for the two schemaless
> surfaces**
>
> **Context.** Order+catalog workload: ~200 writes/s peak today, plausibly 2k/s at 10×;
> money paths need transactions (order + inventory + ledger must commit together);
> catalog attributes vary per merchant (schemaless-ish); team of 6 has deep Postgres
> experience, zero Mongo/Dynamo operations experience.
>
> **Options.**
> 1. *Postgres* — transactions native; JSONB covers catalog variance; 2k/s is
>    comfortably inside one primary + replicas. Weakness: multi-region writes are
>    genuinely hard if we ever need them.
> 2. *DynamoDB* — its champion: effectively zero ops and linear scale; would win at
>    100× our numbers or with a multi-region day-one requirement. Loses now: the
>    order-inventory-ledger transaction becomes application-level choreography — our
>    money path would depend on code discipline instead of the database's guarantee.
> 3. *Postgres + Mongo for catalog* — its champion: "right tool per shape". Loses: two
>    systems to operate, and every order-with-catalog query becomes a join in
>    application code. Polyglot persistence is a cost we'd pay for a problem JSONB
>    already solves.
>
> **Decision.** Option 1. The deciding constraint is the transactional money path plus
> team experience — not fashion in either direction.
>
> **Consequences — including what this makes hard.** Single-region writes: a region
> failover is a runbook (~5 min, RPO 0 via sync replica), not a transparent event.
> JSONB queries need expression indexes added per access pattern — catalog search
> beyond key lookup will eventually want a search index (see trigger). All schema
> migrations go through the expand-migrate-contract pattern to stay zero-downtime.
>
> **Revisit when:** sustained writes >1.5k/s, a real multi-region write requirement,
> or catalog search queries exceed ~50/s (then add a search index *beside* Postgres,
> don't replace it).

**Why this is the shape to copy:** each rejected option is steel-manned — its champion
argument is stated at full strength, then loses to a *named constraint*. Consequences
include the uncomfortable ones. The revisit triggers convert "we chose X forever" into
"X is correct while these numbers hold" — which is the only sense in which any
architecture decision is ever true. **Rubric: real alternatives 2, constraint
grounding 2, evolvability 2.**

---

## Exemplar C — the migration plan

**Brief:** "We're moving billing out of the legacy PHP app into the new platform. Plan
the migration."

### Mid version

> Phase 1 (months 1–3): rebuild billing in the new platform. Feature-freeze legacy
> billing to avoid divergence.
> Phase 2 (month 4): migrate all customer data over a weekend.
> Phase 3: cut over DNS, decommission legacy. Rollback plan: restore from backup.

- **Big-bang migration (#9):** value arrives only at the end; risk arrives all at once,
  on a weekend, in the money path. Three months of feature freeze is a cost paid up
  front for a payoff that may slip.
- "Restore from backup" is not a rollback plan for a *billing* cutover — payments taken
  on the new system during the window would be restored out of existence.
  **Casual one-way door (#6):** the plan doesn't even notice it has one.
  **Rubric: evolvability 0, failure honesty 0, operability 0.**

### Fable version

> Strangler sequence — each step ships alone, the system works after every step, and
> the early steps are reversible by config:
>
> 1. **Read path first (week 1–2).** New platform renders invoices by *reading* legacy
>    billing data through a read-only adapter. Ships user-visible value (the new
>    invoice UI) while writing nothing. Reversible: feature flag per tenant.
> 2. **Shadow writes (week 3–5).** New billing engine computes charges *in parallel*;
>    results logged, not charged. A daily diff report against legacy's charges is the
>    correctness proof. Exit criterion: 14 consecutive days, zero unexplained diffs.
>    (This step is where the plan expects to find the surprises — that is its job.)
> 3. **One-way door, taken deliberately (week 5):** invoice ID format and the events
>    schema are decided and versioned *now*, because after go-live they are public
>    API. Reviewed as an ADR, not in a PR comment.
> 4. **Write cutover, per tenant (week 6+).** Tenants move in cohorts — internal,
>    5%, 50%, all — behind a flag. Legacy keeps receiving shadow writes *from the new
>    system* (direction reversed), so rollback per tenant = flip the flag, and the
>    data is already consistent.
> 5. **Legacy decommission** only after a full billing cycle (month +1) with zero
>    rollbacks. Until then it runs read-only — the fallback is warm.
>
> No feature freeze: legacy changes during the window are absorbed by the diff report
> (step 2 catches divergence mechanically, instead of a freeze preventing it socially).

**Why this is the shape to copy:** risk is spent in small, refundable increments — the
plan's *shape* does the de-risking, not the team's heroism. The one-way door is walked
through on purpose with the lights on. And the first two weeks produce something a user
can see, which keeps the migration politically alive. **Rubric: evolvability 2,
failure honesty 2, operability 2.**

---

## Exemplar D — the bottleneck that was a product decision

**Brief:** "The API is slow under load and CPU is pegged. We're deciding between a
Redis cache layer, more replicas, and autoscaling — which one?"

### Mid version

"All three, to be safe": a cache in front of the hot endpoints (TTL guessed at 60s),
two more replicas, autoscaling on CPU. The infra bill ×2.4; p99 improves 15%; the team
now operates a cache with an invalidation story of "mostly fine". Nobody profiled.

- The question arrived as a **menu**, and was answered as one — **resume-driven (#1)**
  by committee. **Missing numbers (#8):** "slow" and "pegged" were never turned into a
  profile. The actual bottleneck is still in there, now wearing a cache.
  **Rubric: constraint grounding 0.**

### Fable version

1. **Profile under real load before choosing between answers** — the menu might be
   the wrong question. Result: 61% of CPU is JSON-serializing a 1.9 MB `settings`
   blob embedded in *every* response — a 2023 backwards-compat field consumed today
   by exactly one client, on one endpoint.
2. **The cheapest fix lives outside infrastructure entirely:** stop embedding the
   blob; keep it for the one legacy client via content negotiation. A *product
   decision surfaced by a profiler* — one deprecation email and forty lines of code.
3. **Re-measure with the same ruler:** CPU 78% → 31%, p99 890ms → 240ms, same fleet.
   The "scaling problem" is now a growth budget: at 400 rps today and 3× projected,
   current capacity holds with headroom.
4. **Then the honest scaling decision, sized by the constraint sheet:** the workload
   is 9:1 read-heavy → replicas are the right lever *when* sustained CPU crosses 60%
   — an alert encodes the revisit trigger as a number, not a feeling. Redis is
   rejected with its champion stated: it wins when hot-key reads dominate, and the
   profile says they don't.

**Why this is the shape to copy:** scaling an unprofiled system is paying rent on a
bottleneck you haven't met. Profilers regularly find product decisions wearing
infrastructure costumes — and infrastructure bought before measurement is the most
expensive way not to fix them. **Rubric: constraint grounding 2, boring budget 2,
real alternatives 2.**

---

## Exemplar E — the versioning decision that versioned the promises

**Brief:** "We're publishing our public API next quarter. How do we version it?"

### Mid version

> We'll prefix routes with `/v1` since that's standard, and bump to `/v2` when we
> make breaking changes.

Sounds complete; decides nothing. *What counts as breaking?* Undefined — so every PR
review re-litigates it. No additive rules, no support window, no deprecation
mechanics. Six months later "v2" ships as a fork of the codebase, because a URL
prefix was the only versioning tool anyone had. **Rubric: real alternatives 0,
evolvability 0.**

### Fable version (as the ADR it should be)

> **ADR-019: API versioning is a change policy; `/v1` is its least important part**
>
> **The real decision is what changes without a version bump.**
> 1. **Additive is never breaking:** new endpoints, new optional fields, new enum
>    values where documented as open. Clients MUST tolerate unknown fields — stated
>    in the docs and *enforced from day one* by a rotating canary field
>    (`_meta.canary`), so intolerant clients fail in week one, not in year two.
> 2. **Breaking = removal, type change, semantics change** → new URL-prefixed major.
> 3. **The one-way doors are decided now, deliberately**, because no version can
>    reopen them: IDs are opaque strings (never parse them), pagination is the
>    cursor envelope, errors use one envelope (`code`, `message`, `details[]`).
>    These shapes outlive every version.
> 4. **Support window: N−1 for 12 months**, brownouts scheduled before shutdown.
>
> **Header versioning — the rejected champion:** cleaner URLs and per-resource
> evolution; loses on CDN/cache keys, debuggability (a URL in a bug report carries
> its version with it), and partner support cost. Revisit if we ever sell
> resource-level API products.
>
> **Consequences, including the uncomfortable ones:** additive-first means awkward
> names are permanent — renames are breaking, so `created_ts` lives forever. The
> discipline lands on review: the API-route PR template gains one checklist line,
> "does this pass the additive test?"

**Why this is the shape to copy:** the URL token was never the decision. The decision
is *which promises can never be taken back* — made explicit, with enforcement (canary
field, PR checklist) designed in rather than hoped for.
**Rubric: real alternatives 2, evolvability 2, boundary placement 2.**

---

## Exemplar F — the build-vs-buy that counted the whole system

**Brief:** "Should we build our own feature-flag system or pay for one?"

### Mid version

> It's just a boolean in a table with an admin toggle — we'll build it in a week.
> Paying $700/month for something this trivial makes no sense.

The week ships a boolean in a table. Then: percentage rollouts (a sprint), targeting
rules (a sprint), the SOC2 audit log (a sprint), SDK-side caching so a database blip
doesn't take down every service (one bad on-call week, then a sprint)… The comparison
was **v0-of-build against whole-product-of-buy** — the classic estimation lie. A
quarter later the company owns an unowned internal product.
**Infinite generality (#7) meets resume-driven design (#1). Rubric: boring budget 0.**

### Fable version (as the decision record)

> **Deciding axis: is this a differentiator?** Feature flags are commodity
> infrastructure — the novelty budget says *rent commodities, own differentiators*.
> Build only if a hard constraint forbids buying. Constraint sheet: 14 engineers,
> ~30 flags expected in year one, SOC2 needs flag-change audit, and flags sit on the
> request path — a vendor outage must not become our outage.
>
> **Options, each with its champion:**
> 1. **SaaS** — audit, UI, SDKs, targeting on day one. Risk: request-path
>    dependency — mitigated *structurally*: SDKs evaluate locally from a cached
>    ruleset with default-safe values, so a vendor outage degrades to stale flags,
>    not downtime. Cost curve acceptable to ~5× current seats.
> 2. **Self-hosted OSS** — champion: control and flat cost. Loses: we would operate
>    a new stateful service with 14 engineers and no platform team — the boring
>    budget spent running someone else's commodity.
> 3. **Build** — champion: perfect fit, no vendor. Loses when the *system* is scoped
>    instead of the v0: rollouts + targeting + audit + three SDKs + UI + flag
>    lifecycle ≈ quarters of a part-time product, all spent on a commodity.
>
> **Decision: buy — and own the interface.** Every flag read goes through our own
> forty-line `flags.isEnabled(key, ctx)` port; the vendor SDK lives behind it in one
> adapter file. Exit cost = re-implementing one port, not sweeping a codebase.
> "Rent" stays a decision instead of becoming a marriage.
>
> **Revisit when:** spend passes $2k/month, a needed capability is refused, or flag
> volume makes local evaluation latency material.

**Why this is the shape to copy:** build-vs-buy is novelty-budget accounting, and the
mid version compared a toy against a product. The fable version scoped the whole
system, mitigated the real coupling structurally, and kept the exit cheap by owning
the boundary. **Rubric: boring budget 2, real alternatives 2, operability 2.**

---

*Bank status: complete — 6 exemplars: greenfield sizing, decision record, migration,
measure-first scaling, versioning policy, build-vs-buy. Grow it from real usage: any
decision that later earned a "why did we…?" is a candidate.*
