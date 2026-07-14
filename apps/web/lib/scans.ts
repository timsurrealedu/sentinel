import type { ScanResult, Severity } from "@sentinel/scanner";
import { db } from "./db";

const severities: readonly Severity[] = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
];

export async function saveScan(projectName: string, result: ScanResult) {
  const counts = Object.fromEntries(
    severities.map((severity) => [
      severity,
      result.findings.filter((finding) => finding.severity === severity).length,
    ]),
  ) as Record<Severity, number>;

  return db.scan.create({
    data: {
      projectName,
      status: "completed",
      completedAt: new Date(),
      durationMs: result.durationMs,
      filesScanned: result.filesScanned,
      findingsCount: result.findings.length,
      criticalCount: counts.critical,
      highCount: counts.high,
      mediumCount: counts.medium,
      lowCount: counts.low,
      infoCount: counts.info,
      findings: { create: result.findings },
    },
    include: { findings: true },
  });
}
