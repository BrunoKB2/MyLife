/**
 * Regression Test 001 — npm 12+ supply-chain policy for non-registry dependencies (EALLOWGIT / EALLOWREMOTE)
 *
 * Bug encountered during Phase 0:
 * 1. Declaring `@avw/aurelius` via `git+https://...` or `github:...` fails on npm 12+
 *    with `EALLOWGIT` and omits SHA-512 tarball integrity hashes in `package-lock.json`.
 * 2. Switching to an immutable commit-SHA HTTPS tarball without `.npmrc` scoping fails on
 *    npm 12+ with `EALLOWREMOTE`.
 *
 * Invariant:
 * 1. `package.json` must never declare `git:`, `git+https:`, `git+ssh:`, or `github:` dependencies.
 * 2. Any HTTPS URL dependency in root `package.json` must pin an immutable 40-char commit SHA (`.tar.gz`).
 * 3. `.npmrc` must keep `allow-git=none` and scope `allow-remote=root` (never `all`), preventing
 *    transitive dependencies from fetching arbitrary git repos or remote URLs.
 * 4. `@avw/aurelius` must be locked in `package-lock.json` with a cryptographic `sha512-` integrity hash.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("regression 001: package.json avoids git-protocol specifiers and pins commit-SHA tarballs", () => {
  const pkgPath = path.join(repoRoot, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

  const allDeps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
    ...(pkg.optionalDependencies ?? {}),
  };

  const forbiddenGitPrefix = /^(git(\+https?|\+ssh)?:|github:|bitbucket:|gitlab:)/i;

  for (const [name, spec] of Object.entries(allDeps)) {
    assert.equal(
      forbiddenGitPrefix.test(String(spec)),
      false,
      `Dependency "${name}" uses forbidden git specifier "${spec}"`
    );

    if (String(spec).startsWith("https://")) {
      assert.match(
        String(spec),
        /^https:\/\/github\.com\/[^/]+\/[^/]+\/archive\/[0-9a-f]{40}\.tar\.gz$/,
        `HTTPS dependency "${name}" must pin an immutable 40-character commit SHA tarball`
      );
    }
  }
});

test("regression 001: .npmrc enforces allow-git=none and allow-remote=root (never all)", () => {
  const npmrcPath = path.join(repoRoot, ".npmrc");
  assert.equal(fs.existsSync(npmrcPath), true, ".npmrc must exist");

  const lines = fs
    .readFileSync(npmrcPath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && !line.startsWith(";"));

  const config = Object.fromEntries(
    lines.map((line) => {
      const idx = line.indexOf("=");
      return idx === -1 ? [line, ""] : [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
    })
  );

  assert.equal(config["allow-git"], "none", ".npmrc must keep allow-git=none");
  assert.equal(config["allow-remote"], "root", ".npmrc must scope allow-remote=root (never all)");
});

test("regression 001: @avw/aurelius is locked with a sha512 integrity hash in package-lock.json", () => {
  const lockPath = path.join(repoRoot, "package-lock.json");
  assert.equal(fs.existsSync(lockPath), true, "package-lock.json must exist");

  const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
  const entry = lock.packages?.["node_modules/@avw/aurelius"];
  assert.ok(entry, "node_modules/@avw/aurelius must be present in package-lock.json");
  assert.match(
    String(entry.integrity ?? ""),
    /^sha512-[A-Za-z0-9+/=]+$/,
    "node_modules/@avw/aurelius must have a sha512 integrity hash in package-lock.json"
  );
});
