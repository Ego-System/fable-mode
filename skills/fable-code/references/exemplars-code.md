# Calibration exemplars

Each exemplar shows the same task solved twice: the **mid** version (competent-looking,
predictably flawed) and the **fable** version, with annotations naming the exact rubric
dimensions and anti-patterns involved. The point is recognition: after reading these, you
should be able to catch the mid version *in your own draft*.

---

## Exemplar A — the fix that deletes code

**Bug report:** "Dashboard crashes: `Cannot read properties of undefined (reading 'total')`
in `renderUsage`."

### Mid version

```ts
// usage-card.tsx
export function UsageCard({ account }: { account: Account }) {
  let usage = account.usage;
  if (!usage || typeof usage.total !== "number") {   // guard at crash site
    usage = { total: 0, used: 0 };                   // silent default
  }
  try {
    return <Card title="Usage" value={`${usage.used}/${usage.total}`} />;
  } catch (e) {
    console.error("usage render failed", e);         // swallow
    return null;
  }
}
```

The crash is gone. Three things are now wrong:

- **Crash-site patching (#2):** the guard sits where the stack trace pointed. The type
  says `usage: Usage` (non-optional) — somewhere upstream that contract is being violated,
  and every *other* consumer of `account.usage` is still exposed.
- **Silent fallback (#10):** users now see "0/0 usage" — a lie they will act on. Billing
  code reading the same field will lie in money.
- **Defensive slop (#1):** the try/catch around JSX swallows every future rendering bug in
  this component. **Rubric: altitude 0, error honesty 0.**

### Fable version

Trace instead of guard. `account` comes from `getAccount()` → `mapAccountResponse()`.
The mapper skips `usage` for legacy accounts (a branch added for trials). So the domain
type promises what the mapper doesn't deliver — *the type lies, and consumers correctly
trusted it*. The invariant owner is the mapper. Fix there:

```ts
// account-mapper.ts
function mapAccountResponse(raw: RawAccount): Account {
  return {
    ...mapCore(raw),
    // Legacy accounts predate usage metering; the domain contract is that
    // every account has usage, so synthesize the zero-state here.
    usage: raw.usage ? mapUsage(raw.usage) : { total: legacyQuota(raw.plan), used: 0 },
  };
}
```

```ts
// account-mapper.test.ts
it("maps legacy accounts (no raw usage) to their plan quota", () => {
  const account = mapAccountResponse(legacyFixture());
  expect(account.usage).toEqual({ total: 500, used: 0 });
});
```

Delivery note, verbatim: *"Mechanism: legacy accounts bypassed the usage mapping, violating
the non-optional `Account.usage` contract; every consumer trusting the type would crash.
Fixed at the mapper; UsageCard untouched. Sweep: `billingEmail` and `region` have the same
legacy gap in this mapper — reported, not fixed."*

**Why this is the shape to copy:** the diff is one mapper branch plus one test; the mid diff
was nine lines of guards that hid the same bug for the next consumer. The comment states an
invariant, not a narration. The sweep (debugging step 8) found two siblings of the bug.
**Rubric: altitude 2, minimality 2, error honesty 2, invariants 2.**

---

## Exemplar B — the feature that already half-exists

**Task:** "Add CSV export to the transactions list."

### Mid version

New `utils/csv.ts` with hand-rolled escaping (breaks on quotes and newlines — the two
things CSV escaping exists for). New `downloadFile()` helper. An `ENABLE_CSV_EXPORT` env
flag nobody asked for. The button:

```tsx
const handleExport = async () => {
  try {
    const rows = buildCsv(transactions);
    downloadFile(rows, "transactions.csv");
  } catch (e) {
    console.error(e);
    alert("Export failed");   // not the app's error idiom
  }
};
```

- **Reinvention (#3):** the repo already has `lib/download.ts → saveBlob()` (used by PDF
  export) and already depends on `papaparse` for CSV *import*.
- **Speculative generality (#5):** the env flag has exactly one value anyone will ever set.
- **Idiom miss:** every other async button uses the `useAsyncAction` hook (spinner + toast
  on failure); `alert` appears nowhere in the codebase. **Rubric: idiom 0, minimality 1.**

### Fable version

Recon first: `saveBlob` exists, `papaparse` exists, six buttons already use
`useAsyncAction`. So the entire feature is one pure function plus one wired button:

```ts
// transactions-csv.ts
export function toCsvRows(transactions: Transaction[]): string {
  return Papa.unparse(
    transactions.map((t) => ({
      date: t.date.toISOString(),
      description: t.description,   // Papa handles quotes/commas/newlines
      amount: t.amount.toFixed(2),
      currency: t.currency,
    }))
  );
}
```

```tsx
// in TransactionsToolbar — same idiom as the PDF button beside it
const exportCsv = useAsyncAction(async () => {
  saveBlob(new Blob([toCsvRows(transactions)], { type: "text/csv" }), "transactions.csv");
});
```

Contract test on the pure part, hostile inputs first: descriptions containing commas,
quotes, and newlines; the empty list; a 50k-row list (verdict: fine, synchronous, measured).
No flag, no new helpers, failure surfaces through the same toast every other action uses.

**Why this is the shape to copy:** the mid version wrote ~120 lines and introduced two bugs;
the fable version wrote ~25 because recon found the codebase had already made most of the
decisions. **Rubric: idiom 2, minimality 2, contract & edges 2.**

---

## Exemplar C — the test that tests something

**Task:** "Add tests for `applyDiscount(cart, code)`."

### Mid version

```ts
it("applies discount", () => {
  const spy = jest.spyOn(pricing, "lookupCode").mockReturnValue({ pct: 10 });
  const result = applyDiscount(cart, "SAVE10");
  expect(spy).toHaveBeenCalledWith("SAVE10");        // mirror
  expect(result.total).toBe(cart.total * 0.9);       // restates the implementation
});
```

- **Mirror tests (#7):** asserting the mock was called restates the implementation's first
  line; computing the expectation with the same formula the code uses proves only that
  multiplication is deterministic. If the discount logic is wrong, this test agrees with it.

### Fable version

Test the *contract* — including the parts the implementation's author forgot to decide:

```ts
it("applies a percentage code to the eligible subtotal", () => {
  expect(applyDiscount(cartWith({ eligible: 80, excluded: 20 }), "SAVE10").total)
    .toBe(92);                                       // hand-computed, not formula-copied
});
it("rejects an expired code without altering the cart", () => {
  const cart = cartWith({ eligible: 100 });
  expect(() => applyDiscount(cart, "EXPIRED")).toThrow(DiscountError);
  expect(cart.total).toBe(100);                      // no mutation on failure
});
it("never discounts below zero on stacked flat codes", () => {
  expect(applyDiscount(cartWith({ eligible: 5 }), "FLAT10").total).toBe(0);
});
```

The second and third tests each encode a *decision* (failure leaves the cart untouched;
totals clamp at zero). Writing them forces those decisions to be made explicitly — this is
"contract first" (Writing rule 1) enforced through tests. Expected values are hand-computed
constants, so the test disagrees with the code whenever the code is wrong.

---

## Exemplar D — the refactor that proves it changed nothing

**Task:** "This 120-line `calculateShipping` function has grown unreadable — clean it up."

### Mid version

Rewrites the function from scratch into six small helpers with better names, modern
syntax, and — invisibly — three behavior changes: a `>=` that was `>`, a rounding step
moved before the discount, and the undocumented `null → free shipping` quirk "fixed".
Tests still pass, because the tests were thin. Two of the three changes are bugs by
Friday; the third was load-bearing for one enterprise customer.

- **Chesterton's fence violated:** the `null → free` quirk looked wrong and *was the
  contract* — a promo path depended on it. Surviving weirdness usually knows something.
- The rewrite was verified against the tests, not against the *old function* — the only
  authority on what the old function did. **Rubric: verification 0, contract & edges 1.**

### Fable version

Refactor means **behavior-frozen by construction**:

1. **Characterization tests first.** Before touching anything, pin the current behavior —
   including the weird parts: `null` destination (→ free, with a comment: *promo path,
   confirmed in checkout.ts:88*), zero-weight items, the boundary at exactly 50kg.
   These tests encode what *is*, not what should be.
2. **Mechanical steps, runnable between each.** Extract one helper at a time; every
   extraction leaves the suite green. No step both moves *and* modifies code.
3. **The quirks stay quirky, now with names.** `null → free` becomes
   `isPromoDestination()` with the why-comment attached — the refactor's real product
   is that the next reader no longer has to archaeology it.
4. Behavior questions surfaced by the work (should 50kg exactly be oversize?) are
   **reported as questions, not resolved as edits** — behavior change is a separate
   task with a separate review.

Delivery note: *"Structure changed, behavior frozen: 14 characterization tests written
against the original, all green after each of 6 steps. Two suspicious behaviors found
and preserved — flagged for product review, not changed."*

**Why this is the shape to copy:** the mid version treated "cleanup" as a license to
re-decide; the fable version knows a refactor's contract is *bit-for-bit indifference*.
**Rubric: contract & edges 2, verification 2, minimality 2.**

---

## Exemplar E — the performance fix that measured first

**Task:** "The orders page takes 6 seconds to load. Make it fast."

### Mid version

Reads the code, *spots* things that look slow, and fixes them all at once: memoizes three
components, converts a `map` to a `for` loop, adds an LRU cache around `getOrders`, and
lazy-loads two panels. Page feels "faster maybe". The cache now serves stale orders for
up to its TTL — a new bug bought blind. Which change helped? Unknown. Was the bottleneck
even in this code? Never established.

- **Shotgun debugging (#8) applied to performance** — plus a **silent fallback (#10)**:
  the cache trades correctness for speed without anyone deciding that trade.
- Optimizing without a profile is guessing with confidence. **Rubric: verification 0,
  altitude 0.**

### Fable version

1. **Measure before touching.** One profiled load: 6.1s total — 5.4s of it is the
   `/api/orders` response. The frontend is innocent; every React optimization above was
   aimed at 0.7s. **The bottleneck decides the altitude of the fix.**
2. **Localize.** Server timing: the endpoint runs 1 query for orders, then *N* queries
   for each order's items — 412 queries for 137 orders. Classic N+1, born last month
   when items moved to a separate table.
3. **Fix at the source:** one join (or batched `IN` query), shaped by the ORM's own
   idiom for it. No cache — a cache would have *hidden* the N+1 under a correctness
   risk, at the wrong altitude.
4. **Prove with the same ruler:** same page, same dataset: 6.1s → 640ms. The number is
   in the PR. A `test_orders_query_count` regression test pins the query count at 2,
   so the N+1 cannot quietly return.
5. **Sweep:** the same items-relation is loaded in the invoice export — same N+1 there,
   reported, not fixed (scope).

**Why this is the shape to copy:** one measurement replaced four guesses; the fix is
boring, cited to a number, and 8× larger than all the guesses combined. Performance work
is measurement work with a small coding step at the end.
**Rubric: altitude 2, verification 2, minimality 2.**

---

## Exemplar F — the race that a lock wouldn't fix

**Task:** "Users occasionally get two welcome emails. Probably a race — add a lock?"

### Mid version

```ts
let sending = false;                       // module-level flag
async function sendWelcome(userId: string) {
  if (sending) return;                     // check…
  sending = true;                          // …then act
  try { await mailer.send(welcome(userId)); await db.markWelcomed(userId); }
  finally { sending = false; }
}
```

- The flag is **another check-then-act race** (two requests pass `if (sending)` before
  either sets it), it wrongly serializes *different* users, and it lives in one process —
  the production duplicate came from **two workers**, where a module variable protects
  nothing. The stated fix ("add a lock") was accepted without asking *what invariant is
  actually being protected*. **Rubric: invariants 0, altitude 0.**

### Fable version

State the invariant first: **at most one welcome email per user, ever** — a *global*
uniqueness fact. Global invariants live in the store, not in process memory:

```sql
-- welcome_sends: user_id PRIMARY KEY, sent_at
INSERT INTO welcome_sends (user_id) VALUES ($1) ON CONFLICT DO NOTHING;
```

```ts
async function sendWelcome(userId: string) {
  const claimed = await db.claimWelcomeSend(userId);  // the INSERT above; atomic
  if (!claimed) return;                               // someone else owns it — done
  await mailer.send(welcome(userId));
}
```

The uniqueness constraint makes the invariant *structurally unrepresentable to violate* —
any number of workers can race; exactly one wins the insert. Remaining honesty: if
`mailer.send` fails after claiming, the user gets **zero** emails — stated in the
delivery, and chosen deliberately over the duplicate (with a `sent_at IS NULL` sweep job
as the retry path). Verified with the concurrency test the mid version couldn't pass:
20 parallel calls, one email.

**Why this is the shape to copy:** concurrency bugs are invariant bugs. The question is
never "where do I put the lock" but "which single place can *enforce* this fact" —
usually the database, whose whole job is agreeing about facts under concurrency.
**Rubric: invariants 2, contract & edges 2, verification 2.**

---

## Exemplar G — the API that didn't leak its storage

**Task:** "Add an endpoint to fetch a user's activity feed."

### Mid version

```ts
app.get("/api/activities", async (req, res) => {
  const rows = await db.query(
    "SELECT * FROM activities WHERE user_id = $1 ORDER BY created_at DESC",
    [req.query.userId]
  );
  res.json(rows);
});
```

- **`SELECT *` is now the public API.** Internal columns — `is_deleted`, `actor_ip`,
  `experiment_bucket` — ship to every client; the next schema migration is a breaking
  change; deleted rows aren't even filtered.
- **Unbounded:** a five-year-old account returns 40,000 rows. And adding pagination
  later *is a breaking change* — a casual one-way door (architecture catalog #6),
  taken by not noticing it exists.
- The shape is whatever the table happens to be; the consumer's needs never entered
  the design. **Rubric: contract & edges 0, invariants 0.**

### Fable version

The contract first, because every field returned is a promise kept for years:

```ts
// activity-serializer.ts — the allowlist IS the API surface
export function toFeedItem(row: ActivityRow): FeedItem {
  return {
    id: row.public_id,                       // opaque; internal ids never leave
    type: row.kind,                          // discriminant the client switches on
    occurredAt: row.created_at.toISOString(),
    summary: row.summary,
    actor: { name: row.actor_name, avatarUrl: row.actor_avatar },
  };
}
```

```ts
app.get("/api/activities", auth, async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);   // hard cap, documented
  const page = await activities.feedPage(req.user.id, req.query.cursor, limit);
  res.json({ items: page.rows.map(toFeedItem), nextCursor: page.nextCursor });
});
```

- **Cursor pagination from day one** — offset pagination skips and duplicates under
  concurrent inserts, and retrofitting cursors breaks clients. The envelope
  (`items` + `nextCursor`) exists precisely so the shape can grow additively.
- Fields leave by **allowlist**, deleted rows die in the query, the user comes from
  auth — not from a query param anyone can set.
- The contract test feeds the serializer a hostile row (nulls, legacy kinds) and
  asserts the wire shape exactly — guarding the promise, not the implementation.

**Why this is the shape to copy:** the mid version published its database and called
it an API. The fable version decided what to promise — and made the unpromised parts
structurally unable to leak. **Rubric: contract & edges 2, invariants 2, altitude 2.**

---

## Exemplar H — the upgrade that read the changelog

**Task:** "Security scanner flags our HTTP client `hx@0.27` — upgrade to 1.x."

### Mid version

Bump the version, `npm install`, suite green, merged in ten minutes. Two weeks later
timeout retries have silently stopped: 1.x renamed the timeout error code
`ECONNABORTED → ETIMEDOUT`, and the retry logic switches on the old string. The suite
never covered that path — **a green build is not compatibility**, it is the absence of
the tests you didn't write. **Rubric: verification 0.**

### Fable version

1. **Read the migration guide first** — recon applies to dependencies. Two breaking
   changes intersect this codebase: the error-code rename, and array query params now
   serializing as `a=1&a=2` (was `a[]=1&a[]=2`).
2. **Grep every touchpoint before changing anything:** `error.code` (3 sites, 1
   switches on `ECONNABORTED`), array params (1 site — a server that expects the
   bracket form). Each classified affected/unaffected, with the line cited.
3. **Fix both in the upgrade's own commit** — no drive-by modernization of the client
   while in there.
4. **Verify the affected paths, not just the suite:** force a timeout against a stub →
   retry fires; capture the outgoing query string → bracket form preserved via the
   serializer option. Add the regression test the suite was missing (timeout → retry),
   because that exact hole is how the break got in.
5. **Sweep the lockfile diff** for surprise transitive majors; report, don't chase.

**Why this is the shape to copy:** an upgrade's diff is one line; its blast radius is
the changelog's. Read the changelog like a bug report about your future.
**Rubric: verification 2, minimality 2, contract & edges 2.**

---

## Exemplar I — the security fix that fixed the class

**Task:** "Pen-test finding: stored XSS — comment text renders as HTML on the post
page. Fix it."

### Mid version

```tsx
// PostComments.tsx — the reported page
<div>{escapeHtml(comment.body)}</div>
```

…plus a blocklist "sanitizer" stripping `<script>` on write.

- **Crash-site patching (#2), security edition:** the report named *one page*; the
  same raw body renders in the notifications dropdown, the email digest, and the admin
  moderation queue. The class survives — the finding returns under a new ticket.
- The write-side blocklist mutates stored data (goodbye, innocent `<3`) and loses to
  the first encoding trick. Blocklists always lose.
- Escaping at one call site is a convention, and conventions decay.
  **Rubric: altitude 0, invariants 0.**

### Fable version

The altitude question: *where does untrusted text cross into an interpreter?* Fix the
crossing — everywhere, structurally:

1. **Store raw, encode at output.** Sanitizing on write destroys data and cannot adapt
   when the output context changes (HTML today, email and CSV tomorrow).
2. **Find every sink:** grep the field → four render sites. Three already go through a
   shared `<UserText>` component; the fourth inlined the raw body — that inlining *was*
   the vulnerability.
3. **Make the safe path the only path:** `<UserText>` escapes by default; the raw-HTML
   escape hatch is renamed `dangerouslyRenderTrustedHtml`, and a lint rule bans
   `dangerouslySetInnerHTML` outside it. The invariant now lives where reality checks
   it — CI — not in code-review memory.
4. **Verify with the pen-test's own payload** at all four sinks, plus the email digest
   (different encoder, different escaping rules).
5. **Sweep the class:** every other user-controlled string rendered anywhere — display
   name, bio, file names. Display name leaks into one tooltip: reported to the tracker,
   fixed in the same pattern.

**Why this is the shape to copy:** a pen-test report is one stack trace, not the bug.
The mid version patched the reported URL; the fable version made the vulnerability
class unwritable and proved it with the attacker's own input.
**Rubric: altitude 2, invariants 2, verification 2.**

---

*Bank status: complete — 9 exemplars: root-cause fix, recon/reuse, contract tests,
behavior-frozen refactor, measured performance, concurrency-as-invariant, API contract,
dependency upgrade, security-at-the-class. Grow it from real usage: any task where the
first draft and the shipped version differ instructively is a candidate.*
