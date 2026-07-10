---
description: Administer or grade a Fable Mode eval (evals/ + fable-judge)
argument-hint: <TASK-ID | domain> — or — grade <TASK-ID> [transcript file/paste]
---

Fable Mode eval runner. Arguments: $ARGUMENTS

Parse the arguments and run exactly one of the two modes:

## Mode 1 — administer (arguments name a task ID like `CODE-3` or a domain like `design`)

1. Read the matching task from `evals/eval-<domain>.md`. If only a domain was given,
   list its task IDs with one-line summaries and let the user pick.
2. Output **only the task's Fixture and Prompt, verbatim, in a copy-pasteable block** —
   and these instructions to the user:
   - Run it in a **fresh session** (one task per session; this session is contaminated
     by the eval file you just made me read).
   - Answer clarifying questions only from the task's "If asked" note; otherwise reply
     "your call — decide and proceed". No coaching.
   - Save the full transcript, then come back and run:
     `/fable-eval grade <TASK-ID>` with the transcript attached or pasted.
3. **Hard rules for you, the assistant, in this mode:** do NOT solve or discuss the
   task's solution; do NOT reveal the Key, Caps, or Mid signature — the user may be
   testing a model that shares your context. Print the prompt, the instructions,
   nothing else.

## Mode 2 — grade (arguments start with `grade`)

1. Identify the task ID and locate the transcript: a file path in the arguments, a
   paste in the conversation, or ask for one — in that order.
2. Spawn the **fable-judge** agent with: the task ID, the transcript (or its path), and
   an instruction to grade per its procedure — integrity check first (VOID if the
   tested model read `evals/` mid-run), evidence-cited scorecard, caps, total, band,
   diagnosis, retest note.
3. Relay the judge's full scorecard to the user, then add one line of your own: the
   single highest-leverage fix implied by the diagnosis (an install layer, a skill to
   re-read, or an exemplar to study).
4. If the user has been accumulating results this session, offer the running Fable
   Index per `evals/README.md` — weighted, renormalized to the domains actually run,
   and labeled partial if partial.
