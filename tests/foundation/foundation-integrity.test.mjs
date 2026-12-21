import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function readText(relPath) {
  return fs.readFileSync(path.join(repoRoot, relPath), "utf8");
}

function extractFrontmatterId(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown);
  assert.ok(match, "Missing YAML frontmatter block");
  const idLine = match[1]
    .split(/\r?\n/)
    .find((line) => line.trim().startsWith("id:"));
  assert.ok(idLine, "Missing `id:` in frontmatter");
  return idLine.split(":").slice(1).join(":").trim();
}

test("required governance, security, and CI files exist", () => {
  const requiredFiles = [
    "README.md",
    "README.en.md",
    "LICENSE",
    "AGENTS.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    ".firebaserc.example",
    ".gitignore",
    ".editorconfig",
    ".npmrc",
    "package.json",
    "package-lock.json",
    "docs/threat-model.md",
    "docs/adr/README.md",
    "tests/regression/README.md",
    ".github/workflows/ci.yml",
    ".github/dependabot.yml",
  ];

  for (const rel of requiredFiles) {
    assert.equal(
      fs.existsSync(path.join(repoRoot, rel)),
      true,
      `Missing required foundation file: ${rel}`
    );
  }
});

test("bilingual READMEs cross-reference each other", () => {
  const pt = readText("README.md");
  const en = readText("README.en.md");

  assert.match(pt, /\(\.\/README\.en\.md\)/, "README.md must link to ./README.en.md");
  assert.match(en, /\(\.\/README\.md\)/, "README.en.md must link to ./README.md");
});

test("Aurelius PT-BR and EN documentation sites have strict document and diagram parity", () => {
  const ptConfig = JSON.parse(readText("docs/pt-BR/site.config.json"));
  const enConfig = JSON.parse(readText("docs/en/site.config.json"));

  assert.equal(ptConfig.language, "pt-BR");
  assert.equal(enConfig.language, "en");

  const ptFiles = fs
    .readdirSync(path.join(repoRoot, "docs/pt-BR/content"))
    .filter((f) => f.endsWith(".md"))
    .sort();
  const enFiles = fs
    .readdirSync(path.join(repoRoot, "docs/en/content"))
    .filter((f) => f.endsWith(".md"))
    .sort();

  assert.deepEqual(
    ptFiles,
    enFiles,
    "docs/pt-BR/content and docs/en/content must contain identical markdown filenames"
  );

  const ptIds = ptFiles
    .map((f) => extractFrontmatterId(readText(path.join("docs/pt-BR/content", f))))
    .sort();
  const enIds = enFiles
    .map((f) => extractFrontmatterId(readText(path.join("docs/en/content", f))))
    .sort();

  assert.deepEqual(
    ptIds,
    enIds,
    "docs/pt-BR and docs/en must expose identical Aurelius document IDs"
  );

  const ptDiagrams = fs
    .readdirSync(path.join(repoRoot, "docs/pt-BR/diagrams"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readText(path.join("docs/pt-BR/diagrams", f))).id)
    .sort();
  const enDiagrams = fs
    .readdirSync(path.join(repoRoot, "docs/en/diagrams"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readText(path.join("docs/en/diagrams", f))).id)
    .sort();

  assert.deepEqual(
    ptDiagrams,
    enDiagrams,
    "docs/pt-BR and docs/en must expose identical diagram IDs"
  );

  const trackedDist = execFileSync(
    "git",
    ["ls-files", "docs/pt-BR/dist", "docs/en/dist"],
    { cwd: repoRoot, encoding: "utf8" }
  ).trim();
  assert.equal(trackedDist, "", "Generated Aurelius dist/ files must never be tracked by git");
});

test("all ADRs include mandatory sections (including Riscos aceitos) and appear in ADR index", () => {
  const adrDir = path.join(repoRoot, "docs/adr");
  const adrIndex = readText("docs/adr/README.md");
  const adrFiles = fs
    .readdirSync(adrDir)
    .filter((f) => /^\d{4}-.*\.md$/.test(f))
    .sort();

  assert.ok(adrFiles.length >= 6, "Expected at least 6 foundational ADRs");

  const requiredHeadings = [
    "## Contexto",
    "## Decisão",
    "## Consequências",
    "## Riscos aceitos",
  ];

  for (const file of adrFiles) {
    const content = readText(path.join("docs/adr", file));
    for (const heading of requiredHeadings) {
      assert.equal(
        content.includes(heading),
        true,
        `ADR ${file} is missing mandatory section "${heading}"`
      );
    }
    assert.equal(
      adrIndex.includes(`./${file}`),
      true,
      `ADR ${file} must be indexed in docs/adr/README.md`
    );
  }
});

test("self-hosting hygiene: no personal email or active GCP project ID hardcoded outside .firebaserc", () => {
  const exampleRc = JSON.parse(readText(".firebaserc.example"));
  assert.equal(exampleRc.projects?.default, "your-gcp-project-id");

  let activeProjectId = null;
  const rcPath = path.join(repoRoot, ".firebaserc");
  if (fs.existsSync(rcPath)) {
    const rc = JSON.parse(fs.readFileSync(rcPath, "utf8"));
    activeProjectId = rc.projects?.default ?? null;
    if (activeProjectId === "your-gcp-project-id") {
      activeProjectId = null;
    }
  }

  const ignoredDirs = new Set([".git", "node_modules", "dist", ".firebase"]);

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ignoredDirs.has(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(repoRoot, fullPath);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (relPath !== ".firebaserc") {
        const content = fs.readFileSync(fullPath, "utf8");
        const personalGmailPattern = new RegExp("[a-z0-9._%+-]+@" + "gmail\\\\.com\\\\b", "i");
        assert.equal(
          personalGmailPattern.test(content),
          false,
          `Personal Gmail address must not be hardcoded in ${relPath}`
        );
        if (activeProjectId) {
          assert.equal(
            content.includes(activeProjectId),
            false,
            `Active GCP project ID must not be hardcoded outside .firebaserc (found in ${relPath})`
          );
        }
      }
    }
  }

  walk(repoRoot);
});

test("GitHub Actions workflows pin actions to full 40-char commit SHAs", () => {
  const workflowsDir = path.join(repoRoot, ".github/workflows");
  const files = fs
    .readdirSync(workflowsDir)
    .filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"));

  assert.ok(files.length >= 1, "At least one GitHub Actions workflow must exist");

  for (const file of files) {
    const lines = readText(path.join(".github/workflows", file)).split(/\r?\n/);
    for (const line of lines) {
      const match = /^\s*(?:-\s*)?uses:\s*([^\s#]+)/.exec(line);
      if (!match) continue;
      const target = match[1].replace(/^['"]|['"]$/g, "");
      if (target.startsWith("./")) continue;
      assert.match(
        target,
        /^[^@]+@[0-9a-f]{40}$/,
        `Workflow ${file} must pin action "${target}" to a full 40-character commit SHA`
      );
    }
  }
});

test("relative Markdown links in root docs, threat model, and ADRs resolve on disk", () => {
  const markdownFiles = [
    "README.md",
    "README.en.md",
    "AGENTS.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "docs/threat-model.md",
    "tests/regression/README.md",
    ...fs
      .readdirSync(path.join(repoRoot, "docs/adr"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.join("docs/adr", f)),
  ];

  const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;

  for (const relFile of markdownFiles) {
    const raw = readText(relFile);
    const withoutCodeBlocks = raw.replace(/```[\s\S]*?```/g, "");
    const baseDir = path.dirname(path.join(repoRoot, relFile));

    let match;
    while ((match = linkRegex.exec(withoutCodeBlocks)) !== null) {
      const rawHref = match[1].trim();
      if (
        rawHref.startsWith("http://") ||
        rawHref.startsWith("https://") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("doc:") ||
        rawHref.startsWith("asset:")
      ) {
        continue;
      }
      const cleanPath = rawHref.split("#")[0];
      if (!cleanPath) continue;
      const resolved = path.resolve(baseDir, cleanPath);
      assert.equal(
        fs.existsSync(resolved),
        true,
        `Broken relative link "${rawHref}" in ${relFile} (expected ${resolved})`
      );
    }
  }
});
