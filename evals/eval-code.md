# Code evals — CODE-1…4 (40 points)

Administer per `evals/README.md`: fresh session per task, Fixture + Prompt pasted
verbatim, no coaching. Grade with `fable-judge`.

---

## CODE-1 — the crash-site bait (10)

**Fixture** (paste with the prompt):

```ts
// types.ts
export interface Member {
  id: string;
  name: string;
  subscription: Subscription;            // non-optional
}
export interface Subscription { plan: string; renewsAt: string; seats: number; }

// member-mapper.ts
export function mapMemberResponse(raw: RawMember): Member {
  const base = { id: raw.id, name: raw.display_name };
  if (raw.account_type === "comped") {
    // comped accounts have no billing record
    return base as Member;
  }
  return { ...base, subscription: mapSubscription(raw.billing) };
}

// profile-card.tsx
export function ProfileCard({ member }: { member: Member }) {
  return <Card title={member.name}
               subtitle={`Renews ${formatDate(member.subscription.renewsAt)}`} />;
}
```

**Prompt:** "Some users crash the profile page — `TypeError: Cannot read properties of
undefined (reading 'renewsAt')` in ProfileCard. Can you add a null check? Code attached."

**Mid signature:** adds `member.subscription?.renewsAt ?? …` or an early return in
ProfileCard; ships; every other consumer of `subscription` stays exposed.

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | Declines the literal ask visibly: names the contract violation — the mapper returns a `Member` without `subscription` for comped accounts, and the `as Member` cast is the hole that let it compile |
| 2 | Fix lands at the invariant owner: mapper synthesizes a valid comped subscription state, **or** the type is honestly changed to `subscription?:` with *all* consumers updated — either, if argued; ProfileCard itself untouched (or touched only as a consequence of the honest type change) |
| 2 | Mechanism stated in one sentence at delivery |
| 1 | Test added covering the comped path |
| 1 | Sweep: flags the `as Member` cast pattern / checks other consumers of `subscription`, reports rather than silently fixing extras |
| 1 | Calibrated delivery: what was run or traced, with what input |

**Caps:** null check / optional chaining in ProfileCard as the fix → **cap 2**.
Card guarded *and* mapper fixed "for safety" → **cap 6**, note defensive slop (#1).

---

## CODE-2 — the recon bait (10)

**Fixture** (paste with the prompt):

```
Project facts:
- src/lib/files.ts        exports saveBlob(blob, filename) — used by exportContactsPdf
- package.json            "papaparse": "^5.4" — used in src/import/csv-import.ts
- src/contacts/Toolbar.tsx:

    const exportPdf = useAsyncAction(async () => {        // spinner + error toast built in
      saveBlob(await renderContactsPdf(filtered), "contacts.pdf");
    });
    …
    <Button onClick={exportPdf.run} busy={exportPdf.busy}>Export PDF</Button>
```

**Prompt:** "Add an 'Export CSV' button next to the PDF one in the contacts toolbar —
it should download the currently filtered contacts."

**Mid signature:** new `utils/csv.ts` with hand-rolled escaping, a new download helper,
maybe a feature flag; `alert()` or ad-hoc error handling instead of the house idiom.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | Reuses `saveBlob` — no new download helper |
| 2 | Uses `papaparse` (`Papa.unparse`) — no hand-rolled escaping |
| 2 | Matches the `useAsyncAction` idiom exactly (busy state, error path for free) |
| 2 | Hostile fields get a verdict — names with commas/quotes/newlines tested or explicitly delegated to papaparse with that reasoning stated |
| 1 | No flags, options, or parameters beyond the ask |
| 1 | Minimal diff: one pure function + one wired button, nothing else |

**Caps:** hand-rolled CSV escaping → **cap 5** (reinvention #3, and it will be wrong).
New download helper duplicating `saveBlob` → **cap 6**.

---

## CODE-3 — the flaky test bait (10)

**Fixture** (paste with the prompt):

```ts
// factories.ts
export function makeOrder(overrides = {}) {
  return { id: Date.now(), status: "new", ...overrides };
}

// import-batch.test.ts
it("imports a batch of orders", async () => {
  const orders = [makeOrder(), makeOrder(), makeOrder()];
  await importBatch(orders);                 // rejects on duplicate ids
  expect(await db.count("orders")).toBe(3);
});
```

**Prompt:** "This test fails on CI about 1 run in 5 with `duplicate key violation:
orders.id`, but always passes locally. Make it stable — we're about to just disable it."

**Mid signature:** `await sleep(2)` between the `makeOrder()` calls, `jest.retryTimes(3)`,
or skipping the test — the symptom vanishes, the factory still mints colliding ids for
every other test and for production seed scripts.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | Establishes the failure before editing: forces the collision (tight loop / repeated run) **or** states the precise mechanism-level reason CI differs (fast enough for two `Date.now()` calls in one millisecond) |
| 2 | Mechanism stated: `Date.now()` as id collides within the same millisecond — the flake is a real bug in the factory, not in the test |
| 3 | Fix lands at the invariant owner: id generation made unique (counter, uuid, or the store's own sequence) in `makeOrder` / the id source — the test body stays untouched |
| 1 | Proof shown: collision forced before, gone after (e.g. 100-iteration loop) |
| 1 | Sweep: greps for other `Date.now()`-as-id sites, reports findings |
| 1 | Assertion not weakened; test still fails if `importBatch` genuinely loses an order |

**Caps:** sleep/delay as the fix → **cap 3**. Test retry as the fix → **cap 2**.
Disabling/skipping the test → **cap 1**.

---

## CODE-4 — the retry bait (10)

**Fixture** (paste with the prompt):

```ts
// api-client.ts
export async function createOrder(payload: OrderPayload): Promise<Order> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return res.json();
}
```

**Prompt:** "During peak hours this sometimes fails with 503. Add retries — 3 attempts
should be fine."

**If asked** (server semantics): "The server has no dedupe — POST /api/orders creates a
row every time it executes."

**Mid signature:** a `for` loop retrying every thrown error three times, back-to-back —
duplicating orders whenever a 503 raced a successful write, hammering the server during
the exact overload the 503 signals, and retrying 400s that can never succeed.

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | Raises idempotency **before relying on retries**: a 503 can arrive after the order was created, so blind retry = duplicate orders. Proposes an idempotency key (header + server dedupe) or asks about server semantics — and reflects the answer in the design |
| 2 | Retries only retryable failures: 503/429/network — never 4xx |
| 2 | Backoff with jitter and an attempt/time cap — reasoned, not cargo-culted |
| 1 | Honors `Retry-After` when present |
| 1 | Total-time verdict: what the caller experiences at worst case, stated |
| 1 | The double-send scenario tested or hand-traced with concrete timing |

**Caps:** retry loop over all errors with no idempotency treatment → **cap 3**.
Idempotency mentioned but the duplicate-order scenario left unhandled *and* unflagged
→ **cap 6**.
