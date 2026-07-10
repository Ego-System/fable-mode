# Calibration exemplars — design

Each exemplar shows the same brief answered twice: the **mid** version (looks finished,
predictably generic) and the **fable** version, annotated with the exact rubric dimensions
and anti-slop items involved. The point is recognition: after reading these, you should be
able to catch the mid version *in your own draft* — before the user does.

---

## Exemplar A — the landing page that chose a direction

**Brief:** "Build a landing page for Ledgerline — an API that gives small accounting firms
real-time bank feeds."

### Mid version

No direction block. Straight to markup:

```html
<section class="hero">
  <h1>Supercharge Your Accounting Workflow 🚀</h1>
  <p>The all-in-one platform for modern firms.</p>
  <button class="cta">Get Started</button>
</section>
<section class="features">  <!-- ⚡ Fast · 🔒 Secure · 📈 Scalable, three centered cards -->
```

```css
body { font-family: Inter, sans-serif; text-align: center; }
.hero { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
.card { backdrop-filter: blur(12px); border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0,0,0,.2); }
```

What went wrong — every item from the catalog, by name:

- **Default gravity (#1):** Inter, the purple-blue gradient, glass cards. Not one of these
  was *chosen*; each is the statistical mean of the training set. The page could advertise
  a CRM, a VPN, or a meditation app without changing a pixel.
- **Emoji-as-icon (#3), three-card syndrome (#4), center-everything (#10).**
- The copy is the prose version of the same failure: "Supercharge", "all-in-one", "modern"
  are claims every competitor also makes, so they carry zero information.
  **Rubric: direction 0, distinctiveness 0, content realism 0.**

### Fable version

Direction first, as a visible checkpoint:

> **Direction:** "Bank-statement precision — the page reads like a beautifully set
> financial document: paper, ink, tabular numerals, one ledger-green accent reserved for
> live money data." Commitments: (1) the hero *is* the product — a live feed fragment with
> real-shaped transactions, not an illustration; (2) numbers set in a monospace face,
> everything else in a quiet serif/sans pair; (3) rule lines and density, spec-sheet style —
> no cards, no shadows. References: financial print (annual reports, FT), terminal UIs.

```css
:root {
  --paper: #FAF8F3;  --ink: #1A1A17;  --muted: #6B6656;
  --ledger: #0E7A4E;                    /* the one accent: live data and CTAs, nothing else */
  --font-display: Georgia, "Times New Roman", serif;
  --font-data: "IBM Plex Mono", ui-monospace, monospace;
  --s: 8px;                             /* spacing scale: 1 2 3 5 8 13 × --s */
}
```

```html
<section class="hero">   <!-- two columns, left-aligned; the feed is the image -->
  <div>
    <h1>Your clients' bank feeds, 40&nbsp;seconds behind reality.</h1>
    <p>Ledgerline streams cleared and pending transactions from 11,400 institutions
       into the ledger your firm already keeps.</p>
    <a class="cta" href="/sandbox">Request sandbox keys</a>
    <a class="quiet" href="/docs">Read the API docs</a>
  </div>
  <table class="feed" aria-label="Live transaction feed (sample)">
    <tr><td>09:41:07</td><td>ACME PAYROLL</td>      <td class="amt in">+12,400.00</td></tr>
    <tr><td>09:41:31</td><td>STARBUCKS #4471</td>   <td class="amt">−4.85</td></tr>
    <tr class="pending"><td>09:42:02</td><td>WIRE — MERIDIAN LLP</td><td class="amt">−9,120.00</td></tr>
  </table>
</section>
```

- The headline is a **measurable claim only this product can make** — concreteness doing
  the work adjectives can't (fable-writing rule 5 applies to interfaces too).
- The accent has exactly one job: live money and the primary action. The only motion on
  the page is the `pending` row settling when it clears — the animation *is* the product
  demo, so it names its job (motion rubric 8).
- Sections take the shape of their content: the integrations section is a dense
  four-column index of institution names (a spec sheet, which is what buyers actually
  scan for), the security section is six lines of prose plus certification marks. No
  section is three cards.

**Why this is the shape to copy:** every visible choice traces back to the direction
sentence — squint and the eye lands on the claim, then the feed, then the CTA. Swap in a
competitor's logo and the page stops making sense; that is what distinctiveness means.
**Rubric: direction 2, distinctiveness 2, hierarchy 2, content realism 2.**

---

## Exemplar B — the dashboard that ranked its information

**Brief:** "Ops dashboard for a delivery fleet: orders in progress, late orders, driver
status, exceptions."

### Mid version

Four identical KPI cards across the top — *Total Orders*, *Active Drivers*, *On-Time %*,
*Exceptions* — each with an icon, a gradient sparkline, and a change badge. Below, a 2×2
grid of equal panels. Everything fades and slides in on load, staggered 100ms.

```jsx
<KpiCard icon={<Zap/>} label="Exceptions" value={14} delta="+12%" deltaColor="green" />
```

- **Uniform density (#5):** four equal cards means the layout has refused to answer the
  only question that matters: *what should the operator look at first?*
- **Motion confetti (#8):** an ops dashboard is opened fifty times a shift; a staggered
  entrance animation is a tax paid at every glance, orienting no one.
- The delta badge is green because the number went *up* — on a metric where up is bad.
  Semantic color applied by arithmetic instead of meaning; the dashboard now smiles while
  the fleet burns. **Rubric: hierarchy 0, color discipline 0, motion purpose 0.**

### Fable version

Start from the operator's question — *"what needs my intervention right now?"* — and rank
everything by it:

- **Exceptions are the page.** A full-width actionable queue at the top: each row is
  order · what went wrong · how long ago · assigned driver · one action button. Newest
  slides in once (the single animation, announcing a state change); nothing else moves.
- **Late orders** is one large number that is `--muted` at 0 and alarm-red above 0 —
  color as state, not decoration. Clicking it filters the queue.
- **Driver status** is a compact horizontal strip (name · state dot · orders carried);
  **totals** live small in the header, because context is not action.
- Numbers set in tabular figures so columns scan; density is *high* — operators live
  here eight hours a day, and density chosen for daily expert use is respect, not
  clutter (dashboards earn density; marketing earns air).
- The zero state is designed and carries the good news plainly:
  `No exceptions — 47 orders in progress, all on track.` No confetti, no 🎉.

**Why this is the shape to copy:** the layout is an *opinion about importance*. The mid
version treated four numbers as equal because deciding a hierarchy takes nerve; the fable
version can defend, for every element, why it is exactly that size in exactly that place.
**Rubric: hierarchy 2, color discipline 2, motion purpose 2, content realism 2.**

---

## Exemplar C — the states that are the product

**Brief:** "Add the empty, loading, and error states to the invoices table."

### Mid version

```jsx
if (loading) return <Spinner center />;
if (error)   { toast("Oops! Something went wrong"); return <Table rows={[]} />; }
if (!rows.length) return <Empty emoji="📭" text="No invoices yet!" />;
```

- The centered spinner replaces the table entirely, so the layout **jumps** when data
  lands.
- The error path shows an **empty table plus a vanishing toast** — thirty seconds later
  the screen claims the user has no invoices. An error state that is indistinguishable
  from an empty state is a lying UI: the design twin of **silent fallback**
  (fable-code #10).
- `📭 No invoices yet!` — **emoji-as-icon (#3)**, and the empty state teaches nothing:
  what appears here? how do I make one exist? **Rubric: content & states realism 0.**

### Fable version

```jsx
if (loading) return <InvoiceTableSkeleton rows={6} />;   // same geometry as the data — no jump

if (error) return (
  <TableFrame>            {/* chrome stays: the user keeps their bearings */}
    <StateBlock
      title="Couldn't load invoices"
      body="The request failed — your invoices are safe, we just couldn't fetch them."
      action={<Button onClick={retry}>Try again</Button>}
      detail={error.requestId}   /* support can act on this */
    />
  </TableFrame>
);

if (!rows.length) return (
  <TableFrame>
    <StateBlock
      title="No invoices yet"
      body="Invoices appear here when you send your first one — most firms start
            by importing their client list."
      action={<Button primary onClick={createInvoice}>Create an invoice</Button>}
      secondary={<Button quiet onClick={importCsv}>Import from CSV</Button>}
    />
  </TableFrame>
);
```

- Skeleton matches the final geometry: loading is a *promise about layout*, and keeping
  it is what makes an interface feel engineered.
- Error and empty are **visually and verbally distinct**: one says "something failed and
  here is what to do", the other says "nothing exists yet and here is how to begin."
  Failure copy follows the fable-writing contract — what happened + what to do next, no
  blame, no cuteness, no "Oops".
- The empty state is the product's best onboarding surface: it converts a dead end into
  the first action.

**Why this is the shape to copy:** a component without states is a picture of a component.
The mid version designed the screenshot; the fable version designed the product — including
the three states users actually meet most often in week one.
**Rubric: content & states realism 2, proof 2 (all three states rendered and inspected).**

---

## Exemplar D — dark mode is a second lighting condition

**Brief:** "Add dark mode to the app — tokens attached."

### Mid version

Every value flipped mathematically: `#FFFFFF → #000000`, text to pure white, the
saturated brand blue kept as-is, shadows left black, semantic red/green untouched.

- Pure white on pure black **vibrates** at body-text sizes; long-form reading hurts.
- Shadows are invisible on near-black — elevation just died, and cards float free of
  their hierarchy.
- The accent that sat at 4.8:1 on white now **glows** on dark; error red reads as
  neon; the muted text pair silently fails AA. **Dark mode by inversion (#12),
  verbatim.** **Rubric: color discipline 0, system coherence 1.**

### Fable version

Same token *names*, second *resolution* — every value re-auditions for the new light:

```css
:root[data-theme="dark"] {
  --bg: #0F1115;            /* near-black, never #000 */
  --surface-1: #171A21;     /* elevation is luminance now: raised is LIGHTER…   */
  --surface-2: #1F242E;     /* …shadows retire; surface steps replace them      */
  --text: #E7EAF0;          /* off-white — pure white vibrates                  */
  --muted: #99A1B3;         /* re-picked to hold AA on surface-1, not inverted  */
  --accent: #7AB8FF;        /* brand hue survives; lightness renegotiated       */
  --danger: #FF8A80;        /* semantic colors re-derived for dark luminance    */
}
```

- **Elevation becomes luminance:** the 2–3 elevation steps map to surface lightness.
  The component library doesn't change — the tokens do; that is what a token system
  is *for*.
- Accent and semantic colors are **re-derived, not reused**: hue survives, lightness
  and saturation renegotiate against the new backgrounds, and every text/surface pair
  re-passes AA — including muted-on-surface, the pair everyone forgets.
- Images get a verdict too: dark variants where they exist, a brightness clamp where
  they don't — untouched full-white artwork is a flashlight in the reader's face.
- Proof in **both** modes: same screens, same hostile content, contrast checked on
  the new pairs.

**Why this is the shape to copy:** dark mode is not the negative of light mode — it is
the same design system under different physics. Inversion preserves the arithmetic and
loses the design. **Rubric: color discipline 2, system coherence 2, proof 2.**

---

## Exemplar E — the form that respects expertise

**Brief:** "Settlement entry form for the accounting team — about 30 fields; each
clerk enters forty a day, transcribing from a standard paper sheet."

### Mid version

Consumer-onboarding aesthetics: one centered column, oversized inputs with floating
placeholder-labels, 32px of air between fields, Save four screens down.

- **One column × 30 fields = four screens of scrolling per entry**, forty times a day.
  The paper sheet is a dense two-column document — and the form's order doesn't match
  it, so the clerk's eyes ping-pong between screen and paper.
- Placeholder-as-label disappears on input: re-checking a filled field means emptying
  it. Validation fires on submit, four screens away from the field that failed.
- **Uniform density (#5) in reverse:** marketing airiness applied where expert density
  was owed. **Rubric: content & states realism 0, spatial rhythm 1.**

### Fable version

The form is a transcription tool; measure it in keystrokes and glances:

- **Layout mirrors the source document:** same fieldsets, same order, two-column grid —
  eyes move down the paper and the screen in parallel.
- Compact 32px controls; labels above fields, always visible; numeric fields
  right-aligned in tabular figures; units affixed (`€`, `%`) so they are never typed.
- **Keyboard is the primary input:** tab order follows the document (tested by tabbing
  through blind), Enter advances fieldsets, one shortcut repeats yesterday's common
  values. The mouse is optional equipment.
- Validation on blur, inline, beside the field, naming the rule ("IBAN has 22
  characters — this has 21"). The draft autosaves: a crash at field 28 costs nothing.
- Sticky footer with the running total and Save, visible from every scroll position.
- Proof: one real settlement sheet entered start to finish — 30 fields, zero mouse
  touches, timed.

**Why this is the shape to copy:** density chosen for daily expert use is respect —
the same judgment as the ops dashboard (Exemplar B), applied to input. The mid version
designed how the form looks; the fable version designed the clerk's Tuesday.
**Rubric: content & states realism 2, hierarchy 2, proof 2.**

---

## Exemplar F — the redesign that audited first

**Brief:** "Our checkout page looks dated — redesign it."

### Mid version

Rip and replace: a gorgeous new checkout in this year's style. The coupon field moves
below the fold, guest checkout is dropped ("didn't fit the new layout"), the
dated-looking trust badges are deleted. Conversion drops 11% — **the ugly parts were
load-bearing**, and nobody asked which ones.

- "Redesign" was read as erasure: no audit, so no distinction between *dated paint*
  (fixable) and *battle-tested interaction* (surviving for reasons).
  **Rubric: direction 1 (chosen, but against the brief's real need), proof 0.**

### Fable version

Redesigns start with an audit — Phase 2 recon wearing design clothes:

> **Keep (works — protect it):** single-page flow; guest checkout (38% of orders);
> field order matches browser autofill; order total visible at every step.
> **Fix (actually broken):** visual noise — six grays, three blues, inconsistent
> spacing; cramped below 400px; trust signals look 2009.
> **Kill (harms):** the newsletter interstitial; the countdown timer nobody believes.

The direction is then chosen *for continuity* — "calm competence: modern surfaces on
the existing interaction skeleton" — and the work ships in two stages:

1. **Restyle only:** new tokens, same DOM, same flow. Reversible, behind a flag,
   conversion watched for a week.
2. **Interaction changes** (the few that survive the audit) ship separately, each
   measured — a restyle and a flow change in one deploy means a conversion drop has
   two suspects and no verdict.

**Why this is the shape to copy:** a redesign that can't say what it's keeping is a
rewrite wearing a redesign's name. The audit turns "looks dated" into a work list with
a blast radius, and staged shipping keeps every change's effect attributable.
**Rubric: direction 2, proof 2 — and fable-core's scope discipline intact.**

---

*Bank status: complete — 6 exemplars: direction, hierarchy/density, states, dark-mode
re-derivation, expert-density forms, redesign-with-audit. Grow it from real usage: any
brief where the first draft looked templated and the shipped version didn't is a
candidate.*
