import { appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { scanDirectory } from "./scanner/index.js";

export const severities = ["none", "low", "medium", "high", "critical"];

export function failOn(value = "none") {
  const severity = value.trim().toLowerCase();
  if (!severities.includes(severity))
    throw new Error(`Invalid fail-on value: ${value}. Use ${severities.join(", ")}.`);
  return severity;
}

export function highestSeverity(findings) {
  return findings.reduce(
    (highest, finding) =>
      severities.indexOf(finding.severity) > severities.indexOf(highest)
        ? finding.severity
        : highest,
    "none",
  );
}

export function shouldFail(findings, threshold) {
  return threshold !== "none" && severities.indexOf(highestSeverity(findings)) >= severities.indexOf(threshold);
}

export function totals(findings) {
  return Object.fromEntries(severities.slice(1).map((severity) => [severity, 0]));
}

export function summary(result, threshold) {
  const counts = totals(result.findings);
  for (const finding of result.findings) counts[finding.severity]++;
  const failed = shouldFail(result.findings, threshold);
  return [
    "## Sentinel scan",
    "",
    `- Files scanned: ${result.filesScanned}`,
    `- Findings: ${result.findings.length} (critical: ${counts.critical}, high: ${counts.high}, medium: ${counts.medium}, low: ${counts.low})`,
    `- Gate: ${threshold}`,
    `- Result: ${failed ? "failed" : "passed"}`,
  ].join("\n");
}

function escapeCommand(value) {
  return String(value).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}

function escapeProperty(value) {
  return escapeCommand(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
}

export function annotation(finding) {
  const properties = `file=${escapeProperty(finding.filePath)},line=${finding.lineNumber},col=${finding.columnStart},endColumn=${finding.columnEnd},title=${escapeProperty(`Sentinel: ${finding.ruleName}`)}`;
  const message = `${finding.severity.toUpperCase()} ${finding.ruleId}: ${finding.description} Masked value: ${finding.maskedValue}. Remediation: ${finding.recommendation}`;
  return `::warning ${properties}::${escapeCommand(message)}`;
}

async function output(name, value, env) {
  const file = env.GITHUB_OUTPUT;
  if (file) return appendFile(file, `${name}<<SENTINEL_OUTPUT\n${value}\nSENTINEL_OUTPUT\n`);
  console.log(`::set-output name=${name}::${escapeCommand(value)}`);
}

export async function run(env = process.env, emit = console.log) {
  const path = env.INPUT_PATH?.trim() || ".";
  const threshold = failOn(env.INPUT_FAIL_ON || "none");
  const result = await scanDirectory(resolve(env.GITHUB_WORKSPACE || process.cwd(), path));
  for (const finding of result.findings) emit(annotation(finding));
  await output("findings", JSON.stringify(result.findings), env);
  await output("files-scanned", String(result.filesScanned), env);
  await output("highest-severity", highestSeverity(result.findings), env);
  if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, `${summary(result, threshold)}\n`);
  if (shouldFail(result.findings, threshold)) throw new Error(`Sentinel found ${highestSeverity(result.findings)} findings; fail-on is ${threshold}.`);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((error) => {
    console.error(error instanceof Error ? error.message : "Sentinel scan failed");
    process.exitCode = 1;
  });
}
