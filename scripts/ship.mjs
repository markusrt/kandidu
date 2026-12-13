#!/usr/bin/env node
// Ships the current feature branch (ADR 007): push, create or reuse the PR, and
// for auto-merge also wait for checks, merge, wait for the Pages deployment,
// and verify the live URL. Requires an authenticated `gh` CLI.
// Usage:
//   node scripts/ship.mjs --mode expert-review|auto-merge
//     [--title <text> --body-file <file>]   (needed when no PR exists yet)
//     [--method rebase|merge|squash] [--dry-run]
// Exit codes: 0 done, 1 checks/deployment failed, 2 usage, 3 precondition.
// Transient failures (gh 401/5xx/network errors, a watch that ends early, the
// Pages artifact race, "Deployment failed, try again later") are retried up to
// MAX_RETRIES times per step, each retry logged as "ship: retry n/MAX"; see
// scripts/ship-retry.mjs.
import { execFileSync, spawnSync } from "node:child_process";
import {
  checksOutcome,
  isPagesDeployTransient,
  isTransient,
  MAX_RETRIES,
  runOutcome,
} from "./ship-retry.mjs";

const WAIT_STEP_MS = 10_000;
const options = { method: "rebase", dryRun: false };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const flag = argv[i];
  if (flag === "--dry-run") options.dryRun = true;
  else if (["--mode", "--title", "--body-file", "--method"].includes(flag)) {
    options[flag.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] =
      argv[++i];
  } else fail(2, `Unknown option: ${flag}`);
}
if (!["expert-review", "auto-merge"].includes(options.mode)) {
  fail(2, "--mode must be expert-review or auto-merge");
}
if (!["rebase", "merge", "squash"].includes(options.method)) {
  fail(2, "--method must be rebase, merge, or squash");
}

function fail(code, message) {
  console.error(`ship: ${message}`);
  process.exit(code);
}

function pause(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function lastLine(text) {
  return (text ?? "").trim().split("\n").at(-1) || "no error output";
}

function logRetry(step, attempt, reason) {
  console.log(`ship: retry ${attempt}/${MAX_RETRIES} (${step}): ${reason}`);
}

// Read-only commands; null on failure, after retrying transient gh errors.
function read(command, args) {
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync(command, args, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 64 * 1024 * 1024,
      }).trim();
    } catch (error) {
      if (attempt > MAX_RETRIES || !isTransient(error.stderr)) return null;
      logRetry(`${command} ${args[0]}`, attempt, lastLine(error.stderr));
      pause(WAIT_STEP_MS);
    }
  }
}

// gh JSON output whatever the exit code (`gh pr checks` exits 8 while
// pending); null when it cannot be read.
function readJson(args) {
  try {
    return JSON.parse(spawnSync("gh", args, { encoding: "utf8" }).stdout);
  } catch {
    return null;
  }
}

// Mutating or long-running commands: printed in dry-run, streamed otherwise.
function act(command, args) {
  console.log(`$ ${command} ${args.join(" ")}`);
  if (options.dryRun) return { ok: true, stderr: "" };
  const result = spawnSync(command, args, {
    encoding: "utf8",
    stdio: ["inherit", "inherit", "pipe"],
  });
  process.stderr.write(result.stderr ?? "");
  return { ok: result.status === 0, stderr: result.stderr ?? "" };
}

// A wait that times out is retried: GitHub's run search lagged 5 minutes
// behind a running main run during the 009 ship.
async function waitFor(what, attempts, probe) {
  for (let round = 0; round <= MAX_RETRIES; round++) {
    if (round > 0) logRetry(`wait for ${what}`, round, "timed out");
    for (let i = 0; i < attempts; i++) {
      const result = await probe();
      if (result) return result;
      pause(WAIT_STEP_MS);
    }
  }
  fail(1, `Timed out waiting for ${what}.`);
}

const repo = read("gh", [
  "repo",
  "view",
  "--json",
  "nameWithOwner,defaultBranchRef",
  "--jq",
  '.nameWithOwner + " " + .defaultBranchRef.name',
]);
if (!repo) fail(3, "gh cannot read this repository. Run `gh auth login`.");
const [slug, base] = repo.split(" ");
const branch = read("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
if (!branch || branch === base) {
  fail(3, `Ship from a feature branch, not ${base}.`);
}
if (read("git", ["status", "--porcelain"])) {
  fail(3, "The worktree has uncommitted changes. Commit the slice first.");
}

const pages = read("gh", [
  "api",
  `repos/${slug}/pages`,
  "--jq",
  '.build_type + " " + .html_url',
]);
const [buildType, pagesUrl] = (pages ?? "").split(" ");
if (buildType !== "workflow") {
  const hint = [
    `GitHub Pages is not set up for GitHub Actions in ${slug}.`,
    "Enable it: Settings > Pages > Build and deployment > Source: GitHub Actions,",
    `or run: gh api -X POST repos/${slug}/pages -f build_type=workflow`,
    "Private repositories need GitHub Pro/Team for Pages; the site is public.",
  ].join("\n");
  if (options.mode === "auto-merge") fail(3, hint);
  console.log(`Note: ${hint}`);
}

if (!act("git", ["push", "-u", "origin", "HEAD"]).ok) fail(1, "Push failed.");

let pr = read("gh", [
  "pr",
  "view",
  branch,
  "--json",
  "number,url,state",
  "--jq",
  'select(.state == "OPEN") | (.number|tostring) + " " + .url',
]);
if (!pr) {
  if (!options.title || !options.bodyFile) {
    fail(2, "No open PR for this branch: pass --title and --body-file.");
  }
  const created = act("gh", [
    "pr",
    "create",
    "--base",
    base,
    "--head",
    branch,
    "--title",
    options.title,
    "--body-file",
    options.bodyFile,
  ]).ok;
  if (!created) fail(1, "PR creation failed.");
  pr = options.dryRun
    ? "<new> <new-PR-URL>"
    : read("gh", [
        "pr",
        "view",
        branch,
        "--json",
        "number,url",
        "--jq",
        '(.number|tostring) + " " + .url',
      ]);
}
const [number, prUrl] = pr.split(" ");
console.log(`PR: ${prUrl}`);

if (options.mode === "expert-review") {
  console.log("Mode expert-review: waiting for a human review and merge.");
  process.exit(0);
}
if (options.dryRun) {
  console.log(
    `Dry run: would wait for checks, merge with --${options.method}, wait for the ${base} deployment, and verify ${pagesUrl}, retrying transient failures up to ${MAX_RETRIES} times per step.`,
  );
  process.exit(0);
}

// `gh pr checks` exits 8 while checks are pending, so only look for output.
await waitFor(
  "PR checks to start",
  30,
  () =>
    spawnSync("gh", ["pr", "checks", number], {
      encoding: "utf8",
    }).stdout?.trim().length > 0,
);
// The watch's exit code is not trusted (it exits 1 on a gh 401); the checks'
// state on GitHub decides.
for (let attempt = 1; ; attempt++) {
  act("gh", ["pr", "checks", number, "--watch", "--fail-fast", "-i", "15"]);
  const outcome = checksOutcome(
    readJson(["pr", "checks", number, "--json", "name,bucket"]),
  );
  if (outcome === "pass") break;
  if (outcome === "fail") fail(1, `Checks failed: ${prUrl}`);
  if (attempt > MAX_RETRIES) fail(1, `Checks did not finish: ${prUrl}`);
  logRetry("PR checks", attempt, "the watch ended while checks were pending");
  pause(WAIT_STEP_MS);
}

for (let attempt = 1; ; attempt++) {
  const merge = act("gh", [
    "pr",
    "merge",
    number,
    `--${options.method}`,
    "--delete-branch",
  ]);
  if (merge.ok) break;
  const state = read("gh", [
    "pr",
    "view",
    number,
    "--json",
    "state",
    "--jq",
    ".state",
  ]);
  if (state === "MERGED") break;
  if (attempt > MAX_RETRIES || !isTransient(merge.stderr)) {
    fail(1, `Merge failed: ${prUrl}`);
  }
  logRetry("merge", attempt, lastLine(merge.stderr));
  pause(WAIT_STEP_MS);
}

const sha = read("gh", [
  "pr",
  "view",
  number,
  "--json",
  "mergeCommit",
  "--jq",
  ".mergeCommit.oid",
]);
const runId = await waitFor(`the ${base} workflow run`, 30, () =>
  read("gh", [
    "api",
    `repos/${slug}/actions/runs?head_sha=${sha}&branch=${base}&event=push`,
    "--jq",
    '.workflow_runs[] | select(.name == "Verify") | .id',
  ]),
);
const runUrl = `https://github.com/${slug}/actions/runs/${runId}`;
const viewRun = () =>
  readJson(["run", "view", runId, "--json", "status,conclusion,jobs"]);
for (let attempt = 1; ; attempt++) {
  act("gh", ["run", "watch", runId, "--exit-status", "-i", "15"]);
  const run = viewRun();
  const outcome = runOutcome(run);
  if (outcome === "success") {
    const deploy = run.jobs.find((job) => job.name === "deploy");
    if (deploy?.conclusion === "success") break;
    fail(
      1,
      `Deployment did not succeed (${deploy?.conclusion || "missing"}): ${runUrl}`,
    );
  }
  if (outcome === "failed") fail(1, `The ${base} run failed: ${runUrl}`);
  // Hard cap: Pages can fail the same way every time (main run 49158875748
  // failed three reruns with "Deployment failed, try again later.").
  if (attempt > MAX_RETRIES && outcome === "deploy-failed") {
    fail(
      1,
      `The deploy job still fails after ${MAX_RETRIES} retries, so it is not transient. The merge is done; read the deploy log and check Settings > Pages before rerunning by hand: ${runUrl}`,
    );
  }
  if (attempt > MAX_RETRIES) {
    fail(
      1,
      `The ${base} run did not finish after ${MAX_RETRIES} retries: ${runUrl}`,
    );
  }
  if (outcome === "pending") {
    logRetry(
      `${base} run`,
      attempt,
      "the watch ended while the run was pending",
    );
    pause(WAIT_STEP_MS);
    continue;
  }
  // Only deploy failed: retry it only for a transient Pages failure.
  if (
    !isPagesDeployTransient(read("gh", ["run", "view", runId, "--log-failed"]))
  ) {
    fail(1, `Deployment failed: ${runUrl}`);
  }
  logRetry("deploy", attempt, "transient Pages deploy failure");
  const artifacts = read("gh", [
    "api",
    `repos/${slug}/actions/runs/${runId}/artifacts`,
    "--jq",
    '.artifacts[] | select(.name == "github-pages") | .id',
  ]);
  for (const id of (artifacts ?? "").split("\n").filter(Boolean)) {
    act("gh", ["api", "-X", "DELETE", `repos/${slug}/actions/artifacts/${id}`]);
  }
  if (!act("gh", ["run", "rerun", runId, "--failed"]).ok) {
    fail(1, `Could not rerun the deployment: ${runUrl}`);
  }
  await waitFor("the deploy rerun to start", 12, () => {
    const status = viewRun()?.status;
    return status && status !== "completed";
  });
}

await waitFor(`${pagesUrl} to respond`, 18, async () => {
  try {
    return (await fetch(pagesUrl, { cache: "no-store" })).ok;
  } catch {
    return false;
  }
});
act("gh", [
  "pr",
  "comment",
  number,
  "--body",
  `Deployed ${sha.slice(0, 7)} to ${pagesUrl} (run: ${runUrl}).`,
]);
console.log(`Live: ${pagesUrl}\nRun: ${runUrl}`);
