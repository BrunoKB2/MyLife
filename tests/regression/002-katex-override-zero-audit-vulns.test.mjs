/**
 * Regression Test 002 — Enforce patched katex >= 0.19.1 override (GHSA-238p-pmpm-9mq7)
 *
 * Bug encountered during Phase 0:
 * `npm audit` failed with exit code 1 reporting 3 low-severity vulnerabilities in
 * `katex` (0.11.0 - 0.18.1, GHSA-238p-pmpm-9mq7) pulled transitively by
 * `@avw/aurelius -> mermaid`.
 *
 * Invariant:
 * `package-lock.json` must resolve `node_modules/katex` to version >= 0.19.1 via
 * npm `overrides` so `npm audit` passes with 0 vulnerabilities at all severity levels.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function parseSemver(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(version));
  assert.ok(match, `Invalid semver: "${version}"`);
  return match.slice(1, 4).map(Number);
}

test("regression 002: katex resolves to >= 0.19.1 in package-lock.json (GHSA-238p-pmpm-9mq7)", () => {
  const lockPath = path.join(repoRoot, "package-lock.json");
  const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  const katexPkg = lock.packages?.["node_modules/katex"];
  assert.ok(katexPkg?.version, "node_modules/katex must exist in package-lock.json");

  const [major, minor, patch] = parseSemver(katexPkg.version);
  const isPatched =
    major > 0 || (major === 0 && (minor > 19 || (minor === 19 && patch >= 1)));

  assert.equal(
    isPatched,
    true,
    `Expected katex >= 0.19.1 to remediate GHSA-238p-pmpm-9mq7, found ${katexPkg.version}`
  );
});
