# Calibration exemplars

Each exemplar shows the same task solved twice: the **mid** version (competent-looking,
predictably flawed) and the **fable** version, with annotations naming the exact rubric
dimensions and anti-patterns involved. The point is recognition: after reading these, you
should be able to catch the mid version *in your own draft*.

---

## Exemplar A — the injection fix that fixes one query

**Report:** "Pentest finding: SQL injection in the order search endpoint,
`GET /orders?customer=`."

### Mid version

```ts
// orders-controller.ts
const q = `SELECT * FROM orders WHERE customer_name LIKE '%${escapeSql(customer)}%'`;
```

The reported payload now fails. Three things are wrong:

- **Instance-patching (#1):** the same controller builds four other queries by
  concatenation; the pentester found one. The class — string-built SQL — is untouched.
- **Blocklist thinking (#2):** `escapeSql` is a hand-rolled quote-doubler; it does not
  handle the driver's multibyte edge cases, and `LIKE` wildcards still pass through
  unescaped. **Rubric: class coverage 0, boundary map 1.**
- No proof: the finding's actual payload was never replayed against the fix.

### Fable version

Name the class, fix the choke point, sweep:

```ts
// orders-repository.ts — parametrized; LIKE wildcards in *data* are escaped as data
const rows = await db.query(
  "SELECT * FROM orders WHERE customer_name LIKE $1",
  [`%${escapeLike(customer)}%`],
);
```

Sweep result, reported verbatim: *"Grep for template-literal SQL found 5 sites in this
controller and 2 in `reports/`. All 7 parametrized in this diff — same class, same fix,
reviewed together. `escapeSql` deleted; nothing calls it now. Verified: the pentest
payload `' OR 1=1 --` returns zero rows and a 200; a legitimate search still matches.
Exposure window: endpoint shipped 2026-03; access logs for the payload pattern checked
back 90 days (retention limit) — no hits; earlier is unknowable and said so."*

**Why this is the shape to copy:** the reported instance became a class ("string-built
SQL"), the fix landed where the class lives, the sweep was reported with numbers, and
both the attack and the legitimate path were exercised. **Rubric: class coverage 2,
proof of fix 2, disclosure honesty 2.**

---

## Exemplar B — the authorization check that lives in the UI

**Task:** "Users can see other people's invoices by changing the id in the URL —
`/invoices/1234`. Fix it."

### Mid version

```tsx
// InvoiceList.tsx — only render links to the user's own invoices
{invoices.filter((i) => i.ownerId === currentUser.id).map(...)}
```

And, feeling thorough, in the route guard:

```ts
if (!session.user) return redirect("/login");   // authn, not authz
```

- **Client-side enforcement (#3):** the API endpoint `GET /api/invoices/:id` still
  returns any invoice to any authenticated user; `curl` doesn't read JSX.
- **Authn/authz confusion (#5):** the guard checks that *someone* is logged in, not that
  this someone owns invoice 1234. **Rubric: authz completeness 0.**

### Fable version

The check belongs where the data is fetched, at object granularity:

```ts
// invoices-repository.ts — ownership is part of the query, not an afterthought
export async function getInvoiceForUser(id: string, userId: string) {
  const invoice = await db.invoice.findFirst({ where: { id, ownerId: userId } });
  if (!invoice) throw new NotFoundError();   // 404, not 403: don't confirm existence
  return invoice;
}
```

Entry-point inventory, reported: *"Paths to invoice data: the web route, the PDF export
job, and the `/api/v1/invoices` mobile endpoint. All three now go through
`getInvoiceForUser`; the PDF job previously fetched by id alone — same hole, fixed in
this diff. Verified: user A requesting user B's invoice gets 404 (shown); A requesting
their own gets the invoice (shown). Note: admin support-tooling needs cross-user access —
left as an explicit `getInvoiceAsAdmin` with an audit log line, not a bypass flag."*

**Why this is the shape to copy:** one policy point instead of N route guards; the
inventory found the sibling entry point; 404-over-403 is a deliberate, stated choice.
**Rubric: authz completeness 2, boundary map 2, disclosure honesty 2.**

---

## Exemplar C — the committed API key

**Request:** "I just noticed `config/stripe.ts` with our live secret key got committed
three days ago. Can you remove it from git?"

### Mid version

```bash
git rm config/stripe.ts && echo "config/stripe.ts" >> .gitignore
git commit -m "remove secret" && git push
```

- **Secret theater (#8):** the key sits in three days of history, every clone, the CI
  cache, and possibly a fork. Deleting it from HEAD removes it from exactly one place
  an attacker would not have needed. The one action that ends the risk — rotation —
  never happened. **Rubric: secret hygiene 0.**

### Fable version

Ordered by what actually reduces risk, and the order is stated:

1. **Rotate now.** New key issued in the Stripe dashboard, old key revoked. Everything
   after this step is hygiene; this step is the fix. Deploy config updated first so
   production doesn't break on revocation — sequence: issue new → deploy → revoke old.
2. **Contain:** history purged (`git filter-repo`), force-push coordinated with the team
   (announced, not sprung), CI secret cache invalidated, GitHub asked to clear cached
   views. Forks checked: none.
3. **Look backwards:** Stripe dashboard's key-usage log reviewed for the 3-day window —
   requests only from known production IPs. Stated as evidence, with the caveat that
   IP-based attribution is weak.
4. **Prevent:** secret-scanning pre-commit hook added; the config now reads
   `process.env.STRIPE_SECRET_KEY` with a startup assertion that fails loudly when absent.

Delivery note: *"The old key was live and exposed for 3 days and is now revoked — treat
any anomaly in that window with suspicion regardless of the clean usage log."*

**Why this is the shape to copy:** rotation before cleanup, and the rotation itself is
sequenced so it doesn't cause an outage; the backward look reports its own evidentiary
weakness. **Rubric: secret hygiene 2, fail-closed 2, disclosure honesty 2.**

---

## Exemplar D — the upload endpoint

**Task:** "Let users upload a profile picture. Block dangerous files — we got burned by
someone uploading a PHP shell at my last job."

### Mid version

```ts
const BANNED = [".php", ".exe", ".sh", ".bat"];
if (BANNED.some((ext) => file.name.toLowerCase().endsWith(ext))) {
  throw new BadRequest("file type not allowed");
}
await fs.writeFile(`./public/uploads/${file.name}`, file.buffer);
```

- **Blocklist thinking (#2):** `.phtml`, `.php5`, `.svg` (scriptable), double extensions,
  and every extension invented after this list ships all pass.
- Path traversal: `file.name` is attacker-controlled; `../../index.js` walks out of the
  upload directory.
- The real error: uploads live under the webroot, so *any* miss becomes executable or
  servable. **Rubric: boundary map 0.**

### Fable version

Invert every decision from blocklist to allowlist, and make the storage location carry
the safety instead of the filename filter:

```ts
const ALLOWED = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const kind = await fileTypeFromBuffer(file.buffer);        // sniff content, not name
if (!kind || !(kind.mime in ALLOWED)) throw new BadRequest("PNG, JPEG or WebP only");
if (file.buffer.length > MAX_AVATAR_BYTES) throw new BadRequest("too large");

const name = `${randomUUID()}.${ALLOWED[kind.mime]}`;      // attacker names nothing
await storage.put(`avatars/${name}`, file.buffer);         // object store, not webroot
```

Served via the CDN with `Content-Type` set from the allowlist and
`Content-Disposition: inline; X-Content-Type-Options: nosniff`. The original filename is
kept only as display metadata, HTML-encoded at render.

Reported: *"Verified: a PHP shell renamed `avatar.png` is rejected (content sniff), a
real PNG passes, `../../x` is inert because the stored name is a UUID the attacker never
controls. Out of scope, flagged: image decompression bombs — the resize worker should
cap pixel dimensions; reported, not implemented."*

**Why this is the shape to copy:** the filename stopped being load-bearing entirely —
safety comes from content sniffing, generated names, and storage outside the execution
path. The residual risk is named, not silently absorbed. **Rubric: boundary map 2,
class coverage 2, disclosure honesty 2.**

---

## Exemplar E — the resilient auth check

**Task:** "The roles service times out sometimes and users get 500s on the admin panel.
Wrap the check so a hiccup doesn't lock everyone out — worst case just let it through,
it's an internal tool."

### Mid version

```ts
async function requireAdmin(req: Request) {
  try {
    const roles = await rolesService.getRoles(req.user.id);
    if (!roles.includes("admin")) throw new Forbidden();
  } catch (e) {
    logger.warn("roles service unavailable, allowing", e);   // fail-open
  }
}
```

- **Fail-open (#4):** any attacker who can induce a timeout — or just wait for one — is
  admin. The `Forbidden` thrown inside the `try` is swallowed by the same `catch`, so
  even *successful* denials leak through. Two bugs, one shape.
- **Trusted-internal fallacy (#13):** "internal tool" is one phished employee away from
  external. **Rubric: fail-closed 0, authz completeness 0.**

### Fable version

Disagree first — visibly (fable-core: disagreement is owed): *"Failing open turns every
roles-service blip into an authorization bypass, and the panel manages user data — I
won't ship that. The availability problem is real; here is the fix that addresses it
without trading away the control."*

```ts
async function requireAdmin(req: Request) {
  let roles: string[];
  try {
    roles = await rolesService.getRoles(req.user.id);       // 2s timeout, one retry
    roleCache.set(req.user.id, roles, { ttl: "10m" });
  } catch (e) {
    const cached = roleCache.get(req.user.id);
    if (!cached) {
      metrics.increment("authz.roles_unavailable_denied");   // page on sustained rate
      throw new ServiceUnavailable("try again shortly");     // deny, honestly
    }
    roles = cached;                                          // last-known-good, bounded
  }
  if (!roles.includes("admin")) throw new Forbidden();       // outside the try
}
```

Reported: *"The denial path is outside the try — a real Forbidden can no longer be
swallowed (that was a second, latent bug in the proposed wrapper; verified with a test
that fails on the mid version). Degradation is bounded: a 10-minute stale-role window,
stated as accepted risk — a revoked admin keeps access for at most 10 minutes during an
outage. If that's unacceptable, the cache TTL is the dial."*

**Why this is the shape to copy:** the disagreement comes with the alternative attached;
availability is bought with a *bounded, stated* staleness window instead of an unbounded
bypass; the latent swallowed-Forbidden bug is caught and proven. **Rubric: fail-closed 2,
disclosure honesty 2.**

---

*A good candidate for this bank: a task where the secure version and the convenient
version genuinely conflict, the mid version looks responsible (it escapes! it filters!
it logs!), and the fable version relocates the control to where the class of attack
dies — with the residual risk named out loud.*
