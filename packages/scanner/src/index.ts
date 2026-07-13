export { shannonEntropy, isHighEntropy } from "./entropy.js";
export {
  DEFAULT_IGNORED_DIRECTORIES,
  readTextFile,
  walkFiles,
} from "./file-filter.js";
export { maskSecret } from "./mask.js";
export { rules } from "./rules.js";
export { scanDirectory, scanText } from "./scanner.js";
export type {
  Finding,
  Rule,
  ScanOptions,
  ScanResult,
  Severity,
} from "./types.js";
