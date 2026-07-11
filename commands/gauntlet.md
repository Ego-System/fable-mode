---
description: Run the Fable Gauntlet (adversarial self-review) on an artifact
argument-hint: [file, diff, or artifact — defaults to the most recent work in this session]
---

Run the Gauntlet — Phase 5 of the Fable Protocol — on: $ARGUMENTS

(If no target is named above, use the most recent substantial artifact in this session:
the last diff, document, or design produced.)

This is adversarial self-review. Its premise: your review of your own work is
sycophantic by default and must be forced not to be.

1. **Re-read the artifact fresh, end to end**, as if authored by someone else. For
   code, read the neighboring files too — idiom and contract violations are invisible
   without them. Your memory of writing it is not the artifact.
2. **Meet the defect quota: 5 candidates** (8 if the work is Consequential — hard to
   reverse, outward-facing, security-relevant). Each candidate specific, mechanical,
   falsifiable: "X breaks when Y because Z". "Could be cleaner" does not count toward
   the quota.
3. **Adjudicate every candidate:** REAL → fix it now. NOT-REAL → one line stating why.
   Do not promote weak candidates to fill the report; do not wave real ones through.
4. **Grade the domain rubric** (from fable-code / fable-design / fable-writing /
   fable-architecture / fable-security — whichever matches; security-sensitive work
   gets fable-security's rubric on top of its base domain's), every dimension 0–2
   with one line of
   evidence. Any 0 → fix and re-run the Gauntlet on what changed. Every 1 is declared
   debt in the final report.
5. **Check the domain anti-pattern catalog by name** — list what the work commits, or
   state "none — checked by name".
6. **Sycophancy guard:** if every candidate came back NOT-REAL and every grade is 2,
   you are reviewing your self-image. Take the part you are least sure about and run
   one more hostile pass before reporting.
7. **Re-verify whatever the fixes touched** — behavior, not claims.

Report: candidates with verdicts · rubric table with evidence · anti-patterns ·
fixes applied and re-verified · declared debt.
