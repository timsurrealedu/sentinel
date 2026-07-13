import { describe, expect, it } from "vitest";
import { maskSecret } from "./mask.js";

describe("maskSecret", () => {
  it("never returns the original value", () => {
    expect(maskSecret("sk_live_51N1234567890")).toBe("sk_l***************90");
    expect(maskSecret("tiny")).toBe("ti********");
    expect(maskSecret("")).toBe("********");
  });
});
