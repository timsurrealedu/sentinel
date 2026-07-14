import { cp, mkdir, rm } from "node:fs/promises";
import { URL } from "node:url";

const dist = new URL("../dist/scanner", import.meta.url);
const scanner = new URL("../../packages/scanner/dist", import.meta.url);

await rm(dist, { force: true, recursive: true });
await mkdir(dist, { recursive: true });
await cp(scanner, dist, {
  recursive: true,
  filter: (source) => !source.endsWith(".d.ts") && !source.endsWith(".test.js"),
});
