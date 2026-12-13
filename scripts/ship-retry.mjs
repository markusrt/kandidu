// Tells transient GitHub failures from real ones for scripts/ship.mjs (ADR 007).
// Pure functions over gh output, so they can be tested without GitHub.

// Each step may retry this often before ship gives up with its usual exit code.
export const MAX_RETRIES = 3;

// gh stderr that says nothing about the PR or the run. The 401 is a token
// hiccup seen during the ships of 005 and 006 C3 with a valid token:
// "failed to get run: HTTP 401: Bad credentials (https://api.github.com/...)".
const TRANSIENT = [
  /HTTP 401: Bad credentials/i,
  /HTTP (408|429|5\d\d)\b/,
  /\b(ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN)\b/,
  /timed out|i\/o timeout|TLS handshake timeout|connection reset|unexpected EOF/i,
];

export function isTransient(output) {
  return TRANSIENT.some((pattern) => pattern.test(output ?? ""));
}

// actions/deploy-pages failures on GitHub's side: it cannot see the
// github-pages artifact the same job just uploaded (main runs 48407782100,
// 48417209107), or Pages rejects the deployment with "Deployment failed, try
// again later." (main run 49158875748). A plain rerun then fails with two
// artifacts, so the fix is: delete them, rerun the failed job.
export function isPagesDeployTransient(log) {
  return /(No|Multiple) artifacts named "github-pages"|Deployment failed, try again later/.test(
    log ?? "",
  );
}

// `gh pr checks --json bucket` -> "pass", "fail", or "pending" (also when the
// checks could not be read).
export function checksOutcome(checks) {
  if (!Array.isArray(checks) || checks.length === 0) return "pending";
  const buckets = checks.map((check) => check.bucket);
  if (buckets.some((bucket) => bucket === "fail" || bucket === "cancel")) {
    return "fail";
  }
  return buckets.includes("pending") ? "pending" : "pass";
}

// `gh run view --json status,conclusion,jobs` -> "success", "pending" (still
// running or unreadable), "deploy-failed" (only the deploy job failed), or
// "failed".
export function runOutcome(run) {
  if (run?.status !== "completed") return "pending";
  if (run.conclusion === "success") return "success";
  const failed = (run.jobs ?? []).filter(
    (job) => !["success", "skipped", "neutral"].includes(job.conclusion),
  );
  return failed.length > 0 && failed.every((job) => job.name === "deploy")
    ? "deploy-failed"
    : "failed";
}
