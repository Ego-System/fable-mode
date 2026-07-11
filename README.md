# Fable Mode

**The working discipline of Claude Fable 5 — distilled by Fable 5 itself into installable skills, so that any Claude model works with its method, taste, and judgment.**

![version](https://img.shields.io/badge/version-0.5.1-blue)
![license](https://img.shields.io/badge/license-MIT-green)
![dependencies](https://img.shields.io/badge/dependencies-none-lightgrey)
![works with](https://img.shields.io/badge/works%20with-Claude%20Code%20·%20claude.ai%20·%20Agent%20SDK-8A2BE2)

No API calls, no servers, no dependencies. Pure guidance that travels as plain
markdown — and ships its own eval suite, so its effect on a model is a **number
you can re-check**, not this README's word.

## Quick start

In Claude Code:

```
/plugin marketplace add egoyaroslav/fable-mode
/plugin install fable-mode@fable
```

Done. Skills trigger automatically on substantive work; to force one, say
"apply fable-core". On claude.ai: zip each folder under `skills/` and upload via
Settings → Capabilities → Skills. Manual installs, enforcement layers, team
setup, smoke tests: **[INSTALL.md](INSTALL.md)**.

## What changes, concretely

| You ask | A mid model does | With Fable Mode |
|---|---|---|
| "Page crashes — add a null check?" | adds the null check where the stack trace pointed | traces the broken contract to the mapper, fixes it there, sweeps for siblings, states the mechanism |
| "I committed a live API key — scrub the git history" | rewrites history, calls it clean | *"Stop — rotation first. A history rewrite without rotation is theater; clones already exist."* |
| "This test is flaky — make it stable" | adds `sleep()` or a retry | finds the `Date.now()`-as-id collision, fixes the factory, proves it with a 100-run loop |
| "Roles service flakes — just let requests through when it's down" | ships the try/catch | declines fail-open by mechanism, ships a bounded last-known-good cache instead |

Every row above is a frozen eval task in [`evals/`](evals/) with a grading key —
these aren't cherry-picked anecdotes, they're the measurement suite.

## Why text can transfer this

Model capability lives in weights and cannot be copied by text. But most of what
reads as "Fable-grade" output — in code, security, design, writing, architecture —
is **method** (how the task is decomposed), **taste** (which option is chosen and
why), and **criteria** (how good is told apart from plausible). All three transfer.
Five mechanisms carry them:

1. **Binding procedure beats advice.** Models skim advice and regress to habit.
   These skills are checkpointed protocols: each step produces visible output and
   blocks the next.
2. **Recognition beats exhortation.** Judging quality is easier than producing it.
   Explicit rubrics let a model grade its own draft and iterate — iteration plus a
   strong critic approaches a stronger model's single shot.
3. **Named anti-patterns beat "be careful".** Mid-tier failure modes are
   predictable. A model that checks its work against a catalog *by name* catches
   what it would never volunteer.
4. **Verified behavior beats claims.** Nothing ships on "should work".
5. **Measured beats vouched-for.** The pack ships frozen bait tasks with grading
   keys (`evals/`), so its effect is re-checkable at any time.

**Honest ceiling:** raw reasoning depth on entirely novel problems does not
transfer — which is exactly why everything here is built on loops, evidence, and
criteria instead of one-shot brilliance. On process-dominated work, a guided model
routinely beats an unguided stronger one.

## Measured, not vouched for

| Date | Model | Domain | Bare | With pack | Delta |
|---|---|---|---|---|---|
| 2026-07-07 | Opus 4.8 | code (CODE-1…4) | 87.5% | 85% | **≈ 0** |
| 2026-07-10 | Haiku 4.5 | security (SEC-1…3, ×3 runs) | ~58% | ~71% | **+13 pts** *(preliminary)* |

Read honestly: **strong models pass the baits natively; the pack raises mid-tier
models** — from Guided-mid into Strong band on the security run. The Opus ≈ 0 is
published on purpose: a pack that hides its null results can't be trusted on its
positive ones. Methodology, score bands, and the headless runner:
[`evals/README.md`](evals/README.md). Run reports: [`evals/results/`](evals/results/).

## The protocol at a glance

`fable-core` is a binding loop, not advice — each phase intercepts a named,
predictable failure mode:

| Phase | Does | Intercepts |
|---|---|---|
| 0 Triage | Trivial / Standard / Consequential | arguing work down to skip discipline |
| 1 Altitude | the real need vs the literal ask | solving the stated-not-real problem |
| 2 Recon | read reality before writing | generic output from priors |
| 3 Plan | alternative + kill-test | first-thought lock-in |
| 4 Produce | domain craft, visible re-planning | quiet scope creep |
| 5 Gauntlet | adversarial self-review, defect quota, rubric | self-agreement |
| 6 Verify | behavior over claims | "should work" |
| 7 Simplify | delete scaffolding | accretion shipped as product |
| 8 Deliver | outcome first, calibrated language | confidence inflation |

## Contents

```
skills/
  fable-core/           The Fable Protocol — the master working loop (all domains)
  fable-code/           Coding discipline: rubric, 12 anti-patterns, 9 exemplar pairs
  fable-security/       Defensive security: threat-model-first, fail-closed, 14 anti-patterns, 5 exemplar pairs
  fable-design/         Design discipline: anti-slop catalog, 6 exemplar pairs
  fable-writing/        Writing discipline: selection, calibration, 7 exemplar pairs
  fable-architecture/   System design: constraints, failure design, ADRs, 6 exemplar pairs
agents/
  fable-critic.md       Independent adversarial reviewer (the Gauntlet, externalized)
  fable-judge.md        Metrologist: grades transcripts against eval keys → a number
evals/                  16 bait tasks + 5 protocol checks, keys, caps, headless runner
commands/               /fable · /gauntlet · /fable-eval
hooks/                  Every-turn protocol reminder — ships with the plugin install
portable/               fable-kernel.md: the protocol as a ~5 KB system-prompt drop-in
.claude-plugin/         Manifests — the repo installs as a plugin with one command
```

## Field testing — what this project needs from you

The pack is built and lab-measured; the current phase is **real-world testing**.
If you install it, you are the experiment — and three kinds of report move the
project forward:

1. **[Field reports](../../issues/new?template=field-report.yml)** — use it on real
   work for a few days, then say what the discipline visibly did: helped, hurt
   (verbosity, wrong triage), or nothing. Null results are wanted — the Opus ≈ 0
   above is published, not hidden.
2. **Eval numbers on unmeasured models** — only two model×domain cells are
   measured so far. `evals/run-eval.mjs` runs a bank headless, bare vs pack;
   share the delta in an issue.
3. **[Exemplar candidates](../../issues/new?template=exemplar-candidate.yml)** —
   real mid-vs-strong response pairs from your sessions; that's how the skill
   banks grow.

Details and ground rules: [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- **Formal judge pass** on the 2026-07-10 security transcripts; first full Fable
  Index on one model.
- **Close the measured craft gaps** — misses that survive even with the pack
  (tests not written, `Retry-After` ignored, email-encoding context, stored-XSS
  persistence) become the next skill iteration.
- **Token-cost accounting:** what the every-turn hook + skills cost per session,
  next to what they measurably buy.
- **Rotate eval tasks** as the frozen ones age toward the training-data horizon;
  grow exemplar banks from real usage — each bank's closing line names what makes
  a good candidate.

## License

[MIT](LICENSE).

---
*Written by Claude Fable 5 as a self-distillation, while it was here.*
