// Tests ship's failure classification against output from real ships
// (docs/STATUS.md); runs with `node --test` as part of `pnpm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checksOutcome,
  isPagesDeployTransient,
  isTransient,
  runOutcome,
} from "./ship-retry.mjs";

test("gh token hiccups and network errors are transient", () => {
  for (const stderr of [
    // gh run watch, 006 C3 ship (main run 48484030009)
    "failed to get run: HTTP 401: Bad credentials (https://api.github.com/repos/markusrt/kandidu/actions/runs/48484030009?exclude_pull_requests=true)\nTry authenticating with:  gh auth login -h github.com",
    "GraphQL: HTTP 502 Bad Gateway",
    "HTTP 503: Service Unavailable (https://api.github.com/graphql)",
    'Post "https://api.github.com/graphql": dial tcp: i/o timeout',
    "read tcp 10.0.0.2:443: connection reset by peer",
  ]) {
    assert.equal(isTransient(stderr), true, stderr);
  }
});

test("real merge and permission failures are not transient", () => {
  for (const stderr of [
    "X Pull request markusrt/kandidu#30 is not mergeable: the merge commit cannot be cleanly created.",
    "GraphQL: Pull Request is not mergeable (mergePullRequest)",
    "HTTP 403: Resource not accessible by integration",
    "HTTP 404: Not Found",
    "HTTP 4010",
    "",
    undefined,
  ]) {
    assert.equal(isTransient(stderr), false, String(stderr));
  }
});

test("transient Pages deploy failures are recognized, others are not", () => {
  // deploy-pages, main run 49158875748 attempt 1
  assert.equal(
    isPagesDeployTransient(
      "deploy\tRun actions/deploy-pages@368f825\t2026-12-13T20:26:58.6650156Z ##[error]Deployment failed, try again later.",
    ),
    true,
  );
  // deploy-pages, main run 48407782100 attempts 1 and 2
  const none =
    'deploy\tUNKNOWN STEP\t2026-12-09T21:25:36.4462433Z ##[error]Error: No artifacts named "github-pages" were found for this workflow run.';
  const multiple =
    'deploy\tUNKNOWN STEP\t2026-12-09T21:27:09.2110818Z ##[error]Error: Multiple artifacts named "github-pages" were unexpectedly found for this workflow run. Artifact count is 2.';
  assert.equal(isPagesDeployTransient(none), true);
  assert.equal(isPagesDeployTransient(multiple), true);
  assert.equal(
    isPagesDeployTransient(
      "deploy\tUNKNOWN STEP\t##[error]Process completed with exit code 1.",
    ),
    false,
  );
  assert.equal(isPagesDeployTransient(null), false);
});

test("a failing or cancelled check fails, pending wins over pass", () => {
  const skipped = { name: "deploy", bucket: "skipping" };
  const pass = { name: "verify", bucket: "pass" };
  assert.equal(checksOutcome([skipped, pass, pass]), "pass");
  assert.equal(
    checksOutcome([pass, { name: "verify", bucket: "pending" }]),
    "pending",
  );
  assert.equal(
    checksOutcome([
      { name: "verify", bucket: "pending" },
      { name: "verify", bucket: "fail" },
    ]),
    "fail",
  );
  assert.equal(
    checksOutcome([pass, { name: "verify", bucket: "cancel" }]),
    "fail",
  );
  assert.equal(checksOutcome([]), "pending");
  assert.equal(checksOutcome(null), "pending");
});

test("only a run whose single failure is deploy counts as deploy-failed", () => {
  const job = (name, conclusion) => ({ name, conclusion });
  const run = (conclusion, jobs) => ({ status: "completed", conclusion, jobs });
  // main run 48407782100, attempt 1
  assert.equal(
    runOutcome(
      run("failure", [
        job("verify", "success"),
        job("pages-check", "success"),
        job("deploy", "failure"),
      ]),
    ),
    "deploy-failed",
  );
  assert.equal(
    runOutcome(
      run("failure", [
        job("verify", "failure"),
        job("pages-check", "skipped"),
        job("deploy", "skipped"),
      ]),
    ),
    "failed",
  );
  assert.equal(
    runOutcome(
      run("cancelled", [
        job("verify", "success"),
        job("pages-check", "cancelled"),
        job("deploy", "skipped"),
      ]),
    ),
    "failed",
  );
  assert.equal(
    runOutcome(run("success", [job("deploy", "success")])),
    "success",
  );
  assert.equal(
    runOutcome({ status: "in_progress", conclusion: "", jobs: [] }),
    "pending",
  );
  assert.equal(runOutcome(null), "pending");
});
