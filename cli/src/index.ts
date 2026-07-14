#!/usr/bin/env node

import { scanDirectory } from "@sentinel/scanner";
import type { Finding, ScanResult } from "@sentinel/scanner";

const usage = "Usage: sentinel scan <path> [--json]";

function formatFinding(finding: Finding): string {
  return `[${finding.severity.toUpperCase()}] ${finding.ruleName}\nFile: ${finding.filePath}:${finding.lineNumber}\nFix: ${finding.recommendation}`;
}

export function formatScan(result: ScanResult): string {
  const header = [
    "Sentinel Security Scan",
    "",
    `Scanned files: ${result.filesScanned}`,
    `Findings: ${result.findings.length}`,
  ];
  return result.findings.length
    ? `${header.join("\n")}\n\n${result.findings.map(formatFinding).join("\n\n")}`
    : header.join("\n");
}

export async function run(args: readonly string[]): Promise<string> {
  const [command, path, ...flags] = args;
  if (command !== "scan" || !path || flags.some((flag) => flag !== "--json"))
    throw new Error(usage);

  const result = await scanDirectory(path);
  return flags.includes("--json")
    ? JSON.stringify(result, null, 2)
    : formatScan(result);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2))
    .then((output) => console.log(output))
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : "Scan failed");
      process.exitCode = 1;
    });
}
