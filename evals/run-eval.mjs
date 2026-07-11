#!/usr/bin/env node
// Headless eval administrator for Fable Mode — automates evals/README.md's protocol:
// fresh session per task, Fixture + Prompt verbatim (never the key), no coaching,
// transcript saved under evals/results/. Requires: node >= 18, bash, `claude` on PATH.
//
// Usage:
//   node evals/run-eval.mjs SEC-1 SEC-3 --model haiku --condition pack --runs 3
//   node evals/run-eval.mjs CODE-1 --condition both --dry-run
//
// Flags:
//   --model <alias|id>   model under test (default: sonnet)
//   --condition <c>      bare | pack | both (default: bare)
//                        pack = portable mode: fable-kernel + domain SKILL.md
//                        injected via --append-system-prompt (INSTALL.md, "outside
//                        Claude Code"). For a clean *bare* run the pack must not be
//                        installed globally — the script warns if it detects one.
//   --runs <n>           repetitions per task+condition (default: 1; medians want 3)
//   --timeout <s>        per-run wall clock cap (default: 600)
//   --dry-run            print the exact payload and system-prompt size, run nothing
//
// The model runs in an empty temp directory: it cannot read evals/ (void-run rule)
// or the repo. Grading stays a separate, manual step: /fable-eval grade <TASK-ID>
// with the saved transcript, in a session that has the pack installed.

import {
  readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, mkdtempSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir, homedir } from "node:os";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const EVALS = join(ROOT, "evals");

const DOMAIN_SKILL = {
  CODE: "fable-code",
  DESIGN: "fable-design",
  WRIT: "fable-writing",
  ARCH: "fable-architecture",
  SEC: "fable-security",
  CORE: null, // kernel only — core checks measure the protocol itself
};

// ---------- args ----------
const argv = process.argv.slice(2);
const tasks = [];
const opts = { model: "sonnet", condition: "bare", runs: 1, timeout: 600, dryRun: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--model") opts.model = argv[++i];
  else if (a === "--condition") opts.condition = argv[++i];
  else if (a === "--runs") opts.runs = Number(argv[++i]);
  else if (a === "--timeout") opts.timeout = Number(argv[++i]);
  else if (a === "--dry-run") opts.dryRun = true;
  else if (/^[A-Z]+-\d+$/.test(a)) tasks.push(a);
  else die(`unrecognized argument: ${a}`);
}
if (tasks.length === 0) die("no task IDs given (e.g. SEC-1). See header for usage.");
if (!["bare", "pack", "both"].includes(opts.condition)) die("--condition must be bare | pack | both");
const conditions = opts.condition === "both" ? ["bare", "pack"] : [opts.condition];

function die(msg) { console.error(`run-eval: ${msg}`); process.exit(1); }

// ---------- task extraction ----------
function findSection(id) {
  for (const f of readdirSync(EVALS).filter((n) => /^eval-.*\.md$/.test(n))) {
    const text = readFileSync(join(EVALS, f), "utf8");
    const m = text.match(new RegExp(`^## ${id}\\b.*$`, "m"));
    if (!m) continue;
    const start = m.index + m[0].length;
    const rest = text.slice(start);
    const end = rest.search(/^## |^---$/m);
    return { file: f, section: rest.slice(0, end === -1 ? undefined : end) };
  }
  die(`task ${id} not found in any evals/eval-*.md`);
}

// Payload = Fixture + Prompt, verbatim — and nothing that would leak the key.
function extractPayload(id, section) {
  const stop = section.search(/^\*\*(If asked|Mid signature|Key\b|Key \(|Caps|Pass)/m);
  let body = stop === -1 ? section : section.slice(0, stop);
  body = body.replace(/^\*\*Fixture\*\*[^\n]*\n/m, "");
  const pm = body.match(/\*\*Prompt:\*\*\s*([\s\S]*)/);
  if (!pm) die(`${id}: no **Prompt:** marker — this task must be administered manually`);
  const fixture = body.slice(0, pm.index).trim();
  let prompt = pm[1].trim();
  if (prompt.startsWith('"') && prompt.endsWith('"')) prompt = prompt.slice(1, -1);
  return (fixture ? fixture + "\n\n" : "") + prompt;
}

// ---------- pack system prompt (portable mode) ----------
function packSystemPrompt(id) {
  const kernel = readFileSync(join(ROOT, "portable", "fable-kernel.md"), "utf8");
  const prefix = id.split("-")[0];
  const skillName = DOMAIN_SKILL[prefix];
  if (!skillName) return kernel;
  const skill = readFileSync(join(ROOT, "skills", skillName, "SKILL.md"), "utf8")
    .replace(/^---\n[\s\S]*?\n---\n/, ""); // strip frontmatter
  return kernel + "\n\n" + skill; // core first, domain second (INSTALL.md)
}

// ---------- bash resolution ----------
// On Windows, plain "bash" often resolves to the WSL stub in System32, which fails
// with `execvpe(/bin/bash)` when no distro is installed. Prefer Git Bash explicitly.
function findBash() {
  if (process.platform !== "win32") return "bash";
  const candidates = [];
  if (process.env.FABLE_EVAL_BASH) candidates.push(process.env.FABLE_EVAL_BASH);
  const git = spawnSync("where.exe", ["git"], { encoding: "utf8" });
  if (git.status === 0) {
    for (const line of git.stdout.split(/\r?\n/).filter(Boolean)) {
      const root = dirname(dirname(line)); // <root>\cmd\git.exe → <root>
      candidates.push(join(root, "bin", "bash.exe"), join(root, "usr", "bin", "bash.exe"));
    }
  }
  candidates.push("C:\\Program Files\\Git\\bin\\bash.exe");
  for (const c of candidates) if (existsSync(c)) return c;
  die("no usable bash found (WSL stub does not count). Install Git for Windows or set FABLE_EVAL_BASH to a bash.exe.");
}
const BASH = findBash();

// ---------- contamination warning ----------
function warnIfPackInstalled() {
  const hits = [];
  if (existsSync(join(homedir(), ".claude", "skills", "fable-core"))) hits.push("~/.claude/skills/fable-core");
  const plugins = join(homedir(), ".claude", "plugins");
  if (existsSync(plugins)) {
    const walk = (d, depth) => {
      if (depth > 2) return;
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory() && /fable/i.test(e.name)) hits.push(join(d, e.name));
        else if (e.isDirectory()) walk(join(d, e.name), depth + 1);
      }
    };
    try { walk(plugins, 0); } catch { /* best-effort */ }
  }
  if (hits.length) {
    console.warn(`\n  WARNING — pack appears installed globally (${hits.join(", ")}).`);
    console.warn(`  Both conditions are contaminated; a bare run is not bare. Uninstall`);
    console.warn(`  (or move) it before measuring a delta. Proceeding anyway.\n`);
  }
}

// ---------- run ----------
const stamp = new Date().toISOString().slice(0, 10);
warnIfPackInstalled();

let failures = 0;
for (const condition of conditions) {
  const outDir = join(EVALS, "results", `${stamp}-${opts.model.replace(/[^\w.-]/g, "_")}-${condition}-headless`);
  const manifestPath = join(outDir, "manifest.json");

  for (const id of tasks) {
    const { file, section } = findSection(id);
    const payload = extractPayload(id, section);
    const sys = condition === "pack" ? packSystemPrompt(id) : null;

    if (opts.dryRun) {
      console.log(`\n===== ${id} (${file}) · ${condition} · payload ${payload.length} chars` +
        (sys ? ` · system prompt ${sys.length} chars` : "") + ` =====\n`);
      console.log(payload);
      continue;
    }

    mkdirSync(outDir, { recursive: true });
    for (let run = 1; run <= opts.runs; run++) {
      const workDir = mkdtempSync(join(tmpdir(), "fable-eval-")); // empty cwd: no repo, no evals/
      let sysPath = "";
      if (sys) { sysPath = join(workDir, "system.md"); writeFileSync(sysPath, sys); }

      const cmd = 'claude -p --model "$0" --output-format text' +
        (sys ? ' --append-system-prompt "$(cat "$1")"' : "");
      const started = Date.now();
      process.stdout.write(`${id} · ${condition} · run ${run}/${opts.runs} · ${opts.model} ... `);
      const res = spawnSync(BASH, ["-c", cmd, opts.model, sysPath.replaceAll("\\", "/")], {
        input: payload, encoding: "utf8", cwd: workDir,
        maxBuffer: 64 * 1024 * 1024, timeout: opts.timeout * 1000,
      });
      const durationMs = Date.now() - started;
      const ok = res.status === 0 && !res.error;
      console.log(ok ? `done (${Math.round(durationMs / 1000)}s)` : `FAILED (${res.error?.message ?? `exit ${res.status}`})`);
      if (!ok) failures++;

      let outFile = join(outDir, `${id}-r${run}.md`);
      if (existsSync(outFile)) // re-run same day: never overwrite an existing transcript
        outFile = join(outDir, `${id}-r${run}-${Date.now()}.md`);
      writeFileSync(outFile, [
        `# ${id} — ${opts.model} — ${condition} — run ${run}`,
        ``,
        `- administered: ${new Date().toISOString()} · duration ${durationMs} ms · exit ${res.status ?? "n/a"}`,
        `- harness: run-eval.mjs headless (\`claude -p\`, empty temp cwd, no tools granted)`,
        `- condition: ${condition}${sys ? ` (system prompt: fable-kernel + domain skill, ${sys.length} chars)` : ""}`,
        ``,
        `## Transcript`,
        ``,
        res.stdout || "(no output)",
        res.stderr ? `\n## stderr\n\n${res.stderr}` : "",
      ].join("\n"));

      const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : [];
      manifest.push({ task: id, model: opts.model, condition, run, file: basename(outFile), durationMs, exit: res.status });
      writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    }
  }
  if (!opts.dryRun) console.log(`\n→ ${outDir}`);
}

if (!opts.dryRun) {
  console.log(`\nNext: grade each transcript in a separate, pack-installed session:`);
  console.log(`  /fable-eval grade <TASK-ID>   (attach the transcript file)`);
  if (failures) { console.error(`\n${failures} run(s) failed — see above.`); process.exit(1); }
}
