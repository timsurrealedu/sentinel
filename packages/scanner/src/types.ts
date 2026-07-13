export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface Rule {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  pattern: RegExp;
  recommendation: string;
  secretGroup?: number;
  filePattern?: RegExp;
}

export interface Finding {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: Severity;
  filePath: string;
  lineNumber: number;
  columnStart: number;
  columnEnd: number;
  maskedValue: string;
  description: string;
  recommendation: string;
}

export interface ScanOptions {
  ignoredDirectories?: ReadonlySet<string>;
  maxFileBytes?: number;
  entropyThreshold?: number;
}

export interface ScanResult {
  root: string;
  filesScanned: number;
  findings: Finding[];
  durationMs: number;
}
