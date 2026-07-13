import { mkdtemp, mkdir, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scanDirectory, scanText } from "./scanner.js";

const cases = [
  ["aws-access-key-id", "const key = 'AKIAIOSFODNN7EXAMPLE'"],
  ["github-token", "const token = 'ghp_abcdefghijklmnopqrstuvwxyz0123456789'"],
  ["slack-token", "SLACK='xoxb-1234567890-abcdefghij'"],
  ["google-api-key", "GOOGLE='AIzaabcdefghijklmnopqrstuvwxyz123456789'"],
  ["private-key", "-----BEGIN PRIVATE KEY-----"],
  [
    "database-url",
    "DATABASE_URL='postgres://demo:not-a-real-password@localhost:5432/app'",
  ],
  ["hardcoded-password", "password = 'not-a-real-password'"],
  [
    "jwt-token",
    "token='eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.invalidsignature123'",
  ],
  ["generic-api-key", "api_key = 'fake_example_value_12345'"],
] as const;

describe("secret rules", () => {
  it.each(cases)(
    "detects %s and never returns the raw match",
    (ruleId, source) => {
      const finding = scanText("src/config.ts", source).find(
        (item) => item.ruleId === ruleId,
      );

      expect(finding).toBeDefined();
      expect(finding?.lineNumber).toBe(1);
      expect(finding?.maskedValue).toContain("********");
      expect(JSON.stringify(finding)).not.toContain(
        source.match(/["']([^"']+)["']/)?.[1] ?? source,
      );
    },
  );

  it("detects sensitive values in .env files only", () => {
    const source = "ACCESS_TOKEN=fake_token_value_123456";

    expect(
      scanText(".env.local", source).some(
        (item) => item.ruleId === "sensitive-env-value",
      ),
    ).toBe(true);
    expect(
      scanText("notes.txt", source).some(
        (item) => item.ruleId === "sensitive-env-value",
      ),
    ).toBe(false);
  });

  it("reports exact line and column", () => {
    const [finding] = scanText(
      "config.ts",
      "safe = true\npassword = 'fake-password'\n",
    );

    expect(finding).toMatchObject({
      lineNumber: 2,
      columnStart: 13,
      columnEnd: 26,
    });
  });

  it("detects otherwise unknown high-entropy strings", () => {
    const findings = scanText(
      "config.ts",
      "value='aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY'",
    );

    expect(findings.some((item) => item.ruleId === "high-entropy-string")).toBe(
      true,
    );
  });
});

describe("directory scanner", () => {
  it("scans text while ignoring configured, binary, large, and symlinked files", async () => {
    const root = await mkdtemp(join(tmpdir(), "sentinel-test-"));
    const outside = await mkdtemp(join(tmpdir(), "sentinel-outside-"));
    await mkdir(join(root, "src"));
    await mkdir(join(root, "node_modules"));
    await writeFile(join(root, "src", "config.ts"), "password='fake-password'");
    await writeFile(join(root, "binary.dat"), Buffer.from([0, 1, 2, 3]));
    await writeFile(join(root, "large.txt"), "x".repeat(101));
    await writeFile(
      join(root, "node_modules", "ignored.ts"),
      "password='ignored-password'",
    );
    await writeFile(join(outside, "secret.ts"), "password='outside-password'");
    await symlink(join(outside, "secret.ts"), join(root, "linked.ts"));

    const result = await scanDirectory(root, { maxFileBytes: 100 });

    expect(result.filesScanned).toBe(1);
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0]?.filePath).toBe("src/config.ts");
  });

  it("rejects a file path as the scan root", async () => {
    const root = await mkdtemp(join(tmpdir(), "sentinel-test-"));
    const file = join(root, "file.ts");
    await writeFile(file, "safe=true");

    await expect(scanDirectory(file)).rejects.toThrow(
      `Not a directory: ${file}`,
    );
  });
});
