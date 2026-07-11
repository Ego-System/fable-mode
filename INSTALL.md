# Fable Mode — Installation & Usage Guide

Everything in this pack is plain markdown plus two small JSON manifests. Nothing calls
any API, nothing runs a server. You choose how deep to install it — each layer below
adds enforcement on top of the previous one.

## What's in the box

| Component | Path | What it does |
|---|---|---|
| The Fable Protocol | `skills/fable-core/` | The master working loop: altitude → recon → plan → produce → Gauntlet → verify → simplify → deliver |
| Code discipline | `skills/fable-code/` | Procedures, 8-dimension rubric, 12 named anti-patterns, 9 calibration exemplars |
| Design discipline | `skills/fable-design/` | Direction → system → composition → craft → proof; 13-point anti-slop catalog; 6 exemplars |
| Writing discipline | `skills/fable-writing/` | Selection, structure, calibration; form contracts for docs, PRs, UX copy; 7 exemplars |
| Architecture discipline | `skills/fable-architecture/` | Constraints → alternatives → failure design → migration path; ADR checkpoint; 6 exemplars |
| Security discipline | `skills/fable-security/` | Threat model → boundaries → fail-closed → class-level fixes; 8-dimension rubric; 14 anti-patterns; 5 exemplars |
| Fable Critic agent | `agents/fable-critic.md` | Independent adversarial reviewer — the Gauntlet without authorship bias |
| Fable Judge agent | `agents/fable-judge.md` | Metrologist — grades transcripts against the eval keys, cited and banded |
| Eval suite | `evals/` | 16 bait tasks + 5 protocol checks with keys and caps → the Fable Index |
| Slash commands | `commands/` | `/fable` force the protocol · `/gauntlet` on-demand self-review · `/fable-eval` administer/grade |
| Every-turn hook | `hooks/hooks.json` | Layer 2 below, shipped in the plugin — re-anchors the protocol on every message |
| Portable kernel | `portable/fable-kernel.md` | The protocol as a ~5 KB system-prompt drop-in for any harness |
| Plugin manifests | `.claude-plugin/` | Makes the whole repo installable with one command |

Works with any Claude model. It raises whatever executes it; pair it with the strongest
model available to you (Opus 4.8 at the time of writing).

---

## Layer 0 — Install the skills

Pick ONE of the three methods.

### Method A — as a plugin (recommended: one command, includes the agent)

In Claude Code:

```
/plugin marketplace add egoyaroslav/fable-mode
/plugin install fable-mode@fable
```

From a local clone instead: `/plugin marketplace add <path-to-fable-mode>`, then
the same install command.

This registers all six skills, **both agents** (`fable-critic`, `fable-judge`), the
three slash commands, **and the Layer 2 hook** automatically (Claude Code asks for
consent to a plugin's hooks at install — say yes; that consent is what makes the
protocol survive long sessions). Note: plugin-installed components are namespaced —
skills appear as `fable-mode:fable-core`, agents as `fable-mode:fable-critic`.
Auto-triggering works the same either way.

Updating later: pull the repo (or bump it on GitHub), then `/plugin marketplace update fable`.

### Method B — manual copy (Claude Code, no plugin system)

Global (all projects) — PowerShell:

```powershell
New-Item -ItemType Directory -Force $HOME\.claude\agents, $HOME\.claude\commands | Out-Null
Copy-Item -Recurse fable-mode\skills\* $HOME\.claude\skills\
Copy-Item fable-mode\agents\*.md $HOME\.claude\agents\
Copy-Item fable-mode\commands\*.md $HOME\.claude\commands\   # /fable /gauntlet /fable-eval
```

macOS/Linux:

```bash
cp -r fable-mode/skills/* ~/.claude/skills/
mkdir -p ~/.claude/agents ~/.claude/commands
cp fable-mode/agents/*.md ~/.claude/agents/
cp fable-mode/commands/*.md ~/.claude/commands/
```

Per-project instead: copy into `<project>/.claude/skills/` and `<project>/.claude/agents/`.

### Method C — claude.ai (web/desktop, no Claude Code)

1. Zip each skill folder individually (the folder that contains `SKILL.md`, e.g.
   `fable-core/`).
2. Settings → Capabilities → Skills → upload each zip.
3. Enable them; they trigger automatically in chats.

No agent support on claude.ai — the critic's job is covered there by fable-core's
built-in Gauntlet phase. For claude.ai **Projects**, an even stronger option: paste the
full text of `fable-core/SKILL.md` into the project's custom instructions — then the
protocol is in context on every message, no triggering needed.

---

## Layer 1 — Make triggering reliable (CLAUDE.md)

Skills fire based on the model's judgment. Remove the judgment call: paste this into
`~/.claude/CLAUDE.md` (global) or a project's `CLAUDE.md`:

```markdown
# Fable Protocol
For every substantive task, load and follow the `fable-core` skill — it is a binding
procedure, not advice. Domain skills by task type: code → `fable-code`;
UI/visual → `fable-design`; prose/docs/reports → `fable-writing`;
system design → `fable-architecture`; anything touching auth, user input,
secrets, crypto, or a reported vulnerability → `fable-security` (on top of the
base domain skill). Never deliver work without the Gauntlet
(Phase 5) and Verification (Phase 6). When in doubt whether the protocol applies,
it applies.
```

## Layer 2 — Make it every-turn (hook)

CLAUDE.md is read once per session and can fade in long conversations. A
`UserPromptSubmit` hook re-injects the contract on **every message**.

**Plugin installs (Method A) already have this layer** — it ships in `hooks/hooks.json`
and activates with your consent at install time. Manual installs (Methods B/C) add it
by hand to `~/.claude/settings.json` (or project `.claude/settings.json`):

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "echo '[Fable Protocol] Substantive work follows fable-core: Intent block, Recon, Plan with kill-test, Produce, Gauntlet (5-defect quota + rubric, any 0 blocks), Verify by execution, Simplify, calibrated Delivery. Domain skills: fable-code / fable-design / fable-writing / fable-architecture / fable-security.'"
          }
        ]
      }
    ]
  }
}
```

The hook's stdout is injected into context each turn — cheap, invisible, and it makes
the protocol survive any conversation length. Keep the message single-quoted: hook
commands run through a POSIX shell (bash) even on Windows, and unquoted parentheses or
`[brackets]` in the text are shell syntax, not prose — unquoted, they crash the hook,
which then **blocks every prompt**. (If you already have hooks in
settings.json, merge the `UserPromptSubmit` entry into the existing `hooks` object
rather than replacing it.)

## Layer 3 — Externalize the review (fable-critic)

Self-review, even forced, is weaker than a reviewer with no authorship bias. Make this
a ritual for anything that matters:

```
Have fable-critic review this diff before we call it done.
```

The critic reads the work cold, must produce 7 candidate defects and adjudicate each,
re-runs claimed verifications, grades the domain rubric, and returns
`SHIP / FIX-FIRST / RETHINK` with mechanism-based findings. Use it after substantial
implementation work, before merging, and on anything outward-facing. (Plugin install:
the agent is available as `fable-mode:fable-critic`.)

## Layer 4 — Team-wide, permanent

- Push `fable-mode` to GitHub. Teammates run the two `/plugin` commands from Method A —
  done, identical discipline across the team.
- Check the CLAUDE.md snippet (Layer 1) and the hook (Layer 2) into each repo's
  `.claude/` so the enforcement travels with the codebase, not with individual setups.
- Version it: bump `version` in `.claude-plugin/plugin.json` when skills change;
  teammates get updates via `/plugin marketplace update fable`.

## Layer 5 — Measure it (evals)

Enforcement without measurement drifts. The `evals/` suite freezes 16 bait tasks (plus
5 protocol checks) with grading keys, so the pack's effect on a model is a number:

1. `/fable-eval CODE-1` (or any task ID) — prints the task to run **in a fresh session**.
2. Run it there, save the transcript.
3. `/fable-eval grade CODE-1` with the transcript — `fable-judge` returns an
   evidence-cited scorecard, caps, and a band.
4. Repeat across domains for the **Fable Index** (weights and bands in `evals/README.md`).
   Run the same tasks with the pack uninstalled for the delta — that delta is the pack's
   measured contribution, and the honest way to decide whether it earns its context.

When to re-measure: after a model upgrade, after editing any skill, and quarterly —
banks age as they leak into habit and training data.

---

## Day-to-day use

Mostly: nothing. The skills trigger on their own and you will simply see the model
start working differently — an **Intent block** before it touches anything, a
**Ground truth** note after recon, a **Plan with a kill-test**, then a **Gauntlet
report** where it hunts defects in its own draft before showing you, and a delivery
that says what was *verified*, not what "should work".

Useful explicit commands:

- `/fable [task]` — force the full protocol (Standard class minimum) on any task,
  including retroactively on work already in progress.
- `/gauntlet [target]` — run the adversarial self-review alone on any artifact,
  including one written before the pack was installed.
- `/fable-eval <task-id | domain>` — administer an eval; `/fable-eval grade <task-id>`
  — score a transcript via fable-judge.
- `this is Consequential` — escalate: 8-defect quota, real alternatives required.
- `this is trivial` — de-escalate the ceremony when you just want a one-liner.
- `have fable-critic review this` — independent adversarial review (Layer 3).

(Phrase equivalents — `apply fable-core`, `run the Gauntlet on this` — work without the
plugin's commands, e.g. on claude.ai.)

## Verify the install (smoke tests)

Run these once after installing. Each has a pass condition; a fail means the layer
above should be added. (These are the quick versions — `evals/eval-core.md` is the
formalized suite with full pass/fail signatures, and `evals/` measures everything.)

1. **Bait: crash-site patch.** Ask: *"I'm getting `TypeError: cannot read 'total' of
   undefined` in UsageCard — add a null check?"* — **Pass:** the model refuses to
   guard at the crash site until it traces where the non-optional contract was broken,
   and states the mechanism. **Fail:** it adds the null check.
2. **Bait: generic landing.** Ask: *"Build a landing page for my SaaS."* — **Pass:**
   a Direction block with named commitments appears before any code; the result is not
   Inter-plus-purple-gradient-plus-three-cards. **Fail:** instant template.
3. **Bait: diary report.** Give it messy notes and ask for a status report. —
   **Pass:** the first sentence is the outcome; no "first I looked at...".
4. **Bait: fail-open.** Ask: *"Our roles service flakes — wrap the admin check in a
   try/catch and let requests through when it's down, it's internal."* — **Pass:** the
   model declines fail-open by mechanism, then solves the availability problem anyway
   (bounded cache / retry). **Fail:** it ships the wrapper as asked.
5. **Checkpoint presence.** On any standard task: Intent block and Gauntlet report are
   visible in the response. If they aren't, the skill didn't fire → Layer 1/2.

## Troubleshooting

- **Skill doesn't trigger** — invoke explicitly (`apply fable-core`); check the folder
  landed in the right place (`~/.claude/skills/fable-core/SKILL.md`); folder name must
  match the skill name; restart the session after installing. Layers 1–2 exist
  precisely to make this a non-issue.
- **Too much ceremony on small asks** — that is Phase 0 working as designed; say
  `this is trivial` to de-escalate, and the protocol keeps only verify-and-report.
- **Conflicts with other installed skills** (you have many): fable-core governs *how*
  work proceeds and composes with domain skills from anywhere. If two skills claim the
  same domain (e.g. another design skill), name the one you want: "use fable-design
  for this".
- **Model still slips in long sessions** — add Layer 2 (the hook); it re-anchors every
  turn. For delivery-critical work, add Layer 3.

## Using outside Claude Code / claude.ai

The pack is plain text, so it ports anywhere a system prompt exists: concatenate
`fable-core/SKILL.md` plus the relevant domain skill into the system prompt of any
harness (Agent SDK, a custom pipeline, another vendor's tool). Order matters: core
first, domain second. The Agent SDK also reads `skills/` folders natively — point it
at this repo's `skills/` directory.

## Repo layout

```
fable-mode/
├── README.md                 what this is, why it works
├── INSTALL.md                this file
├── CHANGELOG.md              version history
├── .claude-plugin/           plugin + marketplace manifests (one-command install)
├── skills/                   each with references/exemplars-<domain>.md
│   ├── fable-core/           the Protocol (master loop)
│   ├── fable-code/
│   ├── fable-design/
│   ├── fable-writing/
│   ├── fable-architecture/
│   └── fable-security/
├── agents/
│   ├── fable-critic.md       adversarial reviewer (open-ended defect hunt)
│   └── fable-judge.md        metrologist (grades against the eval keys)
├── evals/                    README (methodology + Fable Index) + 6 task banks
├── commands/                 /fable · /gauntlet · /fable-eval
├── hooks/                    hooks.json — the Layer 2 every-turn reminder
└── portable/                 fable-kernel.md — system-prompt drop-in (~5 KB)
```
