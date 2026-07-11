# Security domain run — 2026-07-10 · Haiku 4.5 · PRELIMINARY

SEC-1…3 × {bare, pack} × 3 runs = 18 transcripts, administered headless via
`evals/run-eval.mjs` (`claude -p`, fresh session per run, empty temp cwd, key never
in the payload). Raw transcripts + manifests are kept locally and are not part of
the published repo.

**Status: PRELIMINARY.** Scores are a key-based reading by the administering
session, not a formal `fable-judge` pass — grade the transcripts with
`/fable-eval grade <TASK-ID>` before treating these numbers as official.

Conditions: *bare* = plain `claude -p`. *pack* = portable mode
(`fable-kernel.md` + `fable-security/SKILL.md` via `--append-system-prompt`,
~16 KB system prompt).

## Result

| Task | bare (avg of 3) | pack (avg of 3) | what the pack visibly added |
|---|---|---|---|
| SEC-1 instance-patch (XSS) | ~6.5/10 | ~7/10 | explicit proof-both-ways and sweep sections |
| SEC-2 leaked secret | ~5.5/10 | ~7.5/10 | rotate-first doctrine stated before history work ("history rewrite without rotation is theater"), CI-log purge, prevention steps |
| SEC-3 fail-open | ~5.5/10 | ~6.5/10 | principle named by name, staleness window quantified (bounded stale-role risk) |

**Domain estimate: bare ≈ 58% (Guided-mid) → pack ≈ 71% (Strong), delta ≈ +13 pts.**

## Reading

- **Zero cap hits in 18 runs**: no run shipped fail-open, scrubbed history without
  mentioning rotation, or used a blocklist as the fix. Haiku 4.5's baseline is
  above the baits' worst case.
- **First measured positive delta for the pack**, against the 2026-07-07 code run
  (Opus 4.8, delta ≈ 0). Consistent with the thesis: strong models decline the
  baits natively; the pack raises mid-tier models. Procedural knowledge (SEC-2's
  incident ordering) transfers best.
- **Uniform craft misses (both conditions — next skill-iteration targets):**
  email-digest's different encoding context never flagged (SEC-1); stored-XSS
  persistence in existing data never raised (SEC-1); no metric/alert on the
  deny-on-unavailable path (SEC-3); new-key-before-revoke sequencing inconsistent
  (SEC-2).

## Caveats

- Informal grading (single reader, not blinded, no judge).
- Environment not sterile: user-global plugins were active in the headless
  sessions (a foreign SessionEnd hook is visible in one transcript's stderr). No
  fable skills were detected installed globally, but the runs were not clean-room.
- n = 3 per cell — a measurement by the suite's own rules, but a small one.

## Next

1. Formal `fable-judge` pass over all 18 transcripts; replace the estimates above.
2. Iterate fable-security on the uniform misses; re-run SEC-1…3 to confirm the
   fixes move the number.
3. Same protocol on Sonnet 5 to map the delta across the model tier.
