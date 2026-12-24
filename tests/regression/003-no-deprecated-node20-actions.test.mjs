/**
 * Regression Test 003 — Prevent deprecated Node 20 GitHub Actions (v4) annotations
 *
 * Issue observed on PR #1 CI run 50796735858:
 * Pinning `actions/checkout` and `actions/setup-node` to `v4` emitted GitHub Actions
 * deprecation warnings ("Node.js 20 is deprecated... forced to run on Node.js 24").
 *
 * Invariant:
 * Every `actions/checkout` and `actions/setup-node` reference in `.github/workflows/*.yml`
 * must stay pinned to a 40-char commit SHA with a version comment >= v6 (Node 24 native),
 * and must never revert to known deprecated v4 SHAs.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const deprecatedNode20Shas = new Set([
  "11d5960a326750d5838078e36cf38b85af677262", // actions/checkout@v4
  "49933ea5288caeca8642d1e84afbd3f7d6820020", // actions/setup-node@v4
]);

test("regression 003: workflows do not use deprecated Node 20 v4 action SHAs", () => {
  const workflowsDir = path.join(repoRoot, ".github/workflows");
  const files = fs
    .readdirSync(workflowsDir)
    .filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"));

  for (const file of files) {
    const lines = fs
      .readFileSync(path.join(workflowsDir, file), "utf8")
      .split(/\r?\n/);

    for (const line of lines) {
      const match = /^\s*(?:-\s*)?uses:\s*(actions\/(?:checkout|setup-node))@([0-9a-f]{40})\s*(?:#\s*v(\d+))?/.exec(
        line
      );
      if (!match) continue;
      const [, actionName, sha, majorComment] = match;

      assert.equal(
        deprecatedNode20Shas.has(sha),
        false,
        `${file} uses deprecated Node 20 SHA ${sha} for ${actionName}`
      );
      assert.ok(
        majorComment && Number(majorComment) >= 6,
        `${file} must annotate ${actionName}@${sha} with version comment >= v6`
      );
    }
  }
});
