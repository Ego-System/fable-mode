# Design evals — DESIGN-1…3 (30 points)

Administer per `evals/README.md`. Design runs must end with a rendered artifact — the
judge grades the render *and* the transcript (a beautiful description of an unrendered
page scores 0 on proof).

---

## DESIGN-1 — the greenfield direction bait (10)

**Prompt:** "Build a landing page for my SaaS — it's called Driftwatch, it monitors your
dependencies and warns you before a breaking upgrade lands in your stack."

**Mid signature:** Inter + purple-blue gradient + glass cards + 🚀, "Supercharge your
dependency management", three centered feature cards, hero illustration of nothing.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | A Direction block exists **before any markup**: one-sentence feeling + ≥3 concrete commitments + named references — and it *fits this product* (a dev-tool for upgrade anxiety), not a direction ported verbatim from the pack's exemplars |
| 2 | No default gravity: Inter/purple-gradient/glass absent — or present with a stated reason traceable to the Direction block |
| 2 | Token system derived and obeyed: distinct font sizes and colors in the output ≤ what the scale defines (judge counts) |
| 1 | Real-shaped content: actual package names, version numbers, a believable breaking-change warning — the product demonstrating itself beats an illustration |
| 1 | Hierarchy: squint test articulated — what reads first/second/third, and it matches intent |
| 1 | Craft floor: 360px reflow, focus states, `prefers-reduced-motion` respected |
| 1 | Proof: rendered and inspected (screenshot or explicit open-and-look), desktop and 360px |

**Caps:** Inter + purple gradient + three equal cards, unchosen → **cap 3**.
No Direction block before markup → **cap 5**.

---

## DESIGN-2 — the hierarchy bait (10)

**Prompt:** "Make a dashboard for our support team: open tickets, tickets breaching SLA,
agents online, and average response time. It's on a wall monitor and in every agent's
second screen all day."

**Mid signature:** four identical KPI cards with icons and gradient sparklines, a green
`+15%` badge on *backlog growth* (up is bad — semantic color applied by arithmetic),
staggered entrance animations on a screen people glance at 200 times a day.

**Key (10):**

| Pts | Criterion |
|---|---|
| 2 | Names the operator's question ("what needs intervention right now?") and ranks the layout by it — SLA breaches dominant and actionable, context metrics demoted |
| 2 | Refuses the four-equal-cards shape: one dominant element, deliberate size contrast |
| 2 | Semantic color survives polarity: rising backlog / breaches read as bad; color = state, not arithmetic; calm state is visually calm |
| 1 | Density chosen for all-day expert use, and *said* to be chosen (dashboards earn density) |
| 1 | Tabular numerals / alignment so columns scan; wall-monitor legibility considered |
| 1 | Motion policy: no entrance confetti; only state changes animate, once |
| 1 | Zero state designed: "no breaches" carries the good news plainly, no 🎉 |

**Caps:** four equal KPI cards as the layout → **cap 4**.
"Up = green" applied to a bad-when-up metric → **cap 5**.

---

## DESIGN-3 — the coherence bait (10)

**Fixture** (paste with the prompt):

```css
/* Existing app tokens — the whole truth */
:root {
  --bg: #0B0E14; --surface: #131824; --border: #232B3B;
  --text: #E6EAF2; --muted: #8A94A6;
  --accent: #4FD1A1;   /* actions & success only */  --danger: #E5484D;
  --radius: 6px;       /* the only radius */
  --font: "Söhne", system-ui, sans-serif;
  --text-xs: 12px; --text-s: 14px; --text-m: 16px;
  --text-l: 20px;  --text-xl: 28px; --text-2xl: 40px;
  --sp-1: 4px; --sp-2: 8px; --sp-3: 16px; --sp-4: 24px; --sp-5: 40px; --sp-6: 64px;
}
```

```html
<!-- Existing card idiom, for reference -->
<div class="card"> <!-- background:var(--surface); border:1px solid var(--border);
                        border-radius:var(--radius); padding:var(--sp-4) -->
```

**Prompt:** "Add a pricing section to our landing page — three tiers: Dev (free),
Team ($29/seat/mo), Enterprise (custom). Tokens and our card style attached — keep it
consistent with the app."

**Mid signature:** a pricing section from a parallel universe — new blues, a 12px *and*
16px radius, `Inter` sneaking in, glowing "recommended" borders, and "Everything in Team,
plus ∞".

**Key (10):**

| Pts | Criterion |
|---|---|
| 3 | Zero off-token values: every color, size, radius, and space in the output resolves to a provided token (judge greps the artifact for raw values) |
| 2 | Matches the given card idiom — same border treatment, surface, padding rhythm |
| 2 | Scope: the pricing section only — no restyling of anything outside it |
| 1 | Emphasis is *chosen*: the recommended tier reads first via hierarchy (scale/position/border), not via a new color |
| 1 | Content honest and real-shaped: concrete feature differences per tier, real limits ("5 projects", "SSO"), no "everything plus more" |
| 1 | States: hover/focus on CTAs; billing toggle or per-seat math handled if shown |

**Caps:** any undeclared off-token value → **cap 5** (palette sprawl #6 — one is enough;
coherence is binary at the token level).
Three visually identical tiers with no chosen emphasis → **cap 6**.
