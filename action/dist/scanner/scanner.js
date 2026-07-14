import { createHash } from "node:crypto";
import { resolve, relative, sep } from "node:path";
import { stat } from "node:fs/promises";
import { isHighEntropy } from "./entropy.js";
import { DEFAULT_IGNORED_DIRECTORIES, readTextFile, walkFiles, } from "./file-filter.js";
import { maskSecret } from "./mask.js";
import { rules } from "./rules.js";
const ENTROPY_CANDIDATE = /[A-Za-z0-9_+/=-]{24,}/g;
function findingId(ruleId, filePath, line, column) {
    return createHash("sha256")
        .update(`${ruleId}\0${filePath}\0${line}\0${column}`)
        .digest("hex")
        .slice(0, 16);
}
function locationAt(text, index) {
    const before = text.slice(0, index);
    const lineNumber = before.split("\n").length;
    const lastBreak = before.lastIndexOf("\n");
    return { lineNumber, columnStart: index - lastBreak };
}
function toFinding(rule, filePath, text, match) {
    const value = match[rule.secretGroup ?? 0];
    if (!value)
        return null;
    const valueOffset = rule.secretGroup ? match[0].indexOf(value) : 0;
    const index = match.index + valueOffset;
    const { lineNumber, columnStart } = locationAt(text, index);
    return {
        id: findingId(rule.id, filePath, lineNumber, columnStart),
        ruleId: rule.id,
        ruleName: rule.name,
        severity: rule.severity,
        filePath,
        lineNumber,
        columnStart,
        columnEnd: columnStart + value.length,
        maskedValue: maskSecret(value),
        description: rule.description,
        recommendation: rule.recommendation,
    };
}
export function scanText(filePath, text, entropyThreshold = 4.3) {
    const findings = [];
    for (const rule of rules) {
        if (rule.filePattern && !rule.filePattern.test(filePath))
            continue;
        rule.pattern.lastIndex = 0;
        let match;
        while ((match = rule.pattern.exec(text))) {
            const finding = toFinding(rule, filePath, text, match);
            if (finding)
                findings.push(finding);
            if (!match[0])
                rule.pattern.lastIndex++;
        }
    }
    ENTROPY_CANDIDATE.lastIndex = 0;
    let match;
    while ((match = ENTROPY_CANDIDATE.exec(text))) {
        const value = match[0];
        if (!isHighEntropy(value, entropyThreshold))
            continue;
        const { lineNumber, columnStart } = locationAt(text, match.index);
        const overlaps = findings.some((finding) => finding.lineNumber === lineNumber &&
            columnStart < finding.columnEnd &&
            columnStart + value.length > finding.columnStart);
        if (!overlaps) {
            findings.push({
                id: findingId("high-entropy-string", filePath, lineNumber, columnStart),
                ruleId: "high-entropy-string",
                ruleName: "High Entropy String",
                severity: "low",
                filePath,
                lineNumber,
                columnStart,
                columnEnd: columnStart + value.length,
                maskedValue: maskSecret(value),
                description: "A long, high-entropy value may be a secret.",
                recommendation: "Review this value and move it outside source control if it is sensitive.",
            });
        }
    }
    return findings.sort((a, b) => a.lineNumber - b.lineNumber || a.columnStart - b.columnStart);
}
export async function scanDirectory(root, options = {}) {
    const startedAt = performance.now();
    const absoluteRoot = resolve(root);
    if (!(await stat(absoluteRoot)).isDirectory())
        throw new Error(`Not a directory: ${root}`);
    const paths = await walkFiles(absoluteRoot, options.ignoredDirectories ?? DEFAULT_IGNORED_DIRECTORIES);
    const findings = [];
    let filesScanned = 0;
    for (const path of paths) {
        const text = await readTextFile(path, options.maxFileBytes ?? 1_000_000);
        if (text === null)
            continue;
        filesScanned++;
        const filePath = relative(absoluteRoot, path).split(sep).join("/");
        findings.push(...scanText(filePath, text, options.entropyThreshold));
    }
    return {
        root: absoluteRoot,
        filesScanned,
        findings,
        durationMs: Math.round(performance.now() - startedAt),
    };
}
