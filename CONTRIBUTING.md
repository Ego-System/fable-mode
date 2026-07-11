# Contributing

Fable Mode is in its **field-testing phase**. The pack is built and measured in the
lab (see `evals/`); what it needs now is contact with real work. In order of value:

## 1. Field reports (the most valuable thing you can send)

Install the pack, use it on real tasks for a few days, then file a
[field report](../../issues/new?template=field-report.yml): model, task, what the
discipline visibly did — helped, hurt, or nothing. **"No visible difference on
Opus" is a useful report**, not a failed one; the published Opus ≈ 0 delta exists
because someone measured it.

## 2. Eval runs on models we haven't measured

Two data points exist (Opus 4.8 code ≈ 0, Haiku 4.5 security +13 pts preliminary).
Everything else is unmeasured. `evals/run-eval.mjs` administers a bank headless in
both conditions; `evals/README.md` has the protocol. Share your numbers in an issue
even if they're unflattering — *especially* if they're unflattering.

## 3. Exemplar candidates

The skill banks grow from real mid-vs-strong pairs, not invented ones. Caught a
model instance-patching, blocklisting, or shipping "should work"? File an
[exemplar candidate](../../issues/new?template=exemplar-candidate.yml) with the
task, the mid response, and the strong one.

## 4. Skill-text PRs — measured or they don't merge

A change to a `SKILL.md` must come with evidence it moves behavior: an eval delta
(re-run the relevant bank, bare vs pack) or at minimum a before/after transcript on
a frozen task. The suite exists precisely so skill edits aren't vibes.

## Ground rules

- Redact anything private from transcripts before posting.
- Eval tasks and keys under `evals/` are frozen per run — propose changes as new
  task candidates, don't edit graded ones.
- MIT-licensed; by contributing you license your contribution the same way.
