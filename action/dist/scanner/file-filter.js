import { lstat, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
export const DEFAULT_IGNORED_DIRECTORIES = new Set([
    "node_modules",
    ".git",
    "dist",
    "build",
    ".next",
    "vendor",
    "target",
]);
export async function walkFiles(root, ignoredDirectories = DEFAULT_IGNORED_DIRECTORIES) {
    const files = [];
    const pending = [root];
    while (pending.length) {
        const directory = pending.pop();
        if (!directory)
            break;
        for (const entry of await readdir(directory, { withFileTypes: true })) {
            if (entry.isSymbolicLink())
                continue;
            const path = join(directory, entry.name);
            if (entry.isDirectory() && !ignoredDirectories.has(entry.name))
                pending.push(path);
            else if (entry.isFile())
                files.push(path);
        }
    }
    return files.sort();
}
export async function readTextFile(path, maxFileBytes) {
    const stats = await lstat(path);
    if (!stats.isFile() || stats.size > maxFileBytes)
        return null;
    const buffer = await readFile(path);
    if (buffer.includes(0))
        return null;
    const sample = buffer.subarray(0, 8_000);
    let controlCharacters = 0;
    for (const byte of sample) {
        if (byte < 9 || (byte > 13 && byte < 32))
            controlCharacters++;
    }
    return sample.length && controlCharacters / sample.length > 0.1
        ? null
        : buffer.toString("utf8");
}
