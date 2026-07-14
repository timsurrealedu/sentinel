import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { URL, fileURLToPath } from "node:url";
import test from "node:test";
import {
  annotation,
  failOn,
  highestSeverity,
  run,
  shouldFail,
  summary,
  totals,
} from "../dist/index.js";

const secret = "AKIAIOSFODNN7EXAMPLE";

test("validates thresholds and compares severity", () => {
  assert.equal(failOn(), "none");
  assert.equal(failOn("HIGH"), "high");
  assert.throws(() => failOn("urgent"), /Invalid fail-on/);
  assert.equal(
    highestSeverity([{ severity: "low" }, { severity: "critical" }]),
    "critical",
  );
  assert.equal(shouldFail([{ severity: "high" }], "critical"), false);
  assert.equal(shouldFail([{ severity: "high" }], "high"), true);
});

test("formats masked annotations and summary totals", () => {
  const finding = {
    filePath: "src/key.ts",
    lineNumber: 4,
    columnStart: 7,
    columnEnd: 27,
    ruleName: "AWS Access Key ID",
    ruleId: "aws-access-key-id",
    severity: "critical",
    maskedValue: "AKIA************MPLE",
    description: "A key is embedded.",
    recommendation: "Rotate it.",
  };
  const serialized = annotation(finding);
  assert.match(serialized, /file=src\/key.ts,line=4/);
  assert.match(serialized, /Masked value: AKIA\*+/);
  assert.doesNotMatch(serialized, new RegExp(secret));
  assert.deepEqual(totals([]), { low: 0, medium: 0, high: 0, critical: 0 });
  assert.match(
    summary({ filesScanned: 2, findings: [finding] }, "high"),
    /critical: 1/,
  );
});

test("writes defaults and fails only at the configured gate", async () => {
  const root = await mkdtemp(join(tmpdir(), "sentinel-action-"));
  const output = join(root, "output");
  const jobSummary = join(root, "summary");
  await writeFile(join(root, "safe.ts"), "export const safe = true;");
  await writeFile(join(root, "key.ts"), `export const key = '${secret}';`);
  const lines = [];
  const env = {
    GITHUB_WORKSPACE: root,
    GITHUB_OUTPUT: output,
    GITHUB_STEP_SUMMARY: jobSummary,
  };
  await run(env, (line) => lines.push(line));
  const written = await readFile(output, "utf8");
  assert.match(written, /files-scanned/);
  assert.match(written, /highest-severity/);
  assert.doesNotMatch(written, new RegExp(secret));
  assert.equal(lines.length, 1);
  assert.doesNotMatch(lines.join("\n"), new RegExp(secret));
  await assert.rejects(
    run({ ...env, INPUT_FAIL_ON: "critical" }, () => {}),
    /fail-on is critical/,
  );
  assert.match(await readFile(jobSummary, "utf8"), /Result: failed/);
});

test("scans the documented fixture repository", async () => {
  const fixture = fileURLToPath(
    new URL("./fixtures/repository/", import.meta.url),
  );
  const result = await run({ GITHUB_WORKSPACE: fixture }, () => {});
  assert.equal(result.filesScanned, 4);
  assert.equal(highestSeverity(result.findings), "critical");
  assert.ok(result.findings.some((finding) => finding.severity === "low"));
  assert.ok(result.findings.some((finding) => finding.severity === "high"));
});
