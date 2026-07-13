import { describe, expect, it } from "vitest";
import { isHighEntropy, shannonEntropy } from "./entropy.js";

describe("entropy", () => {
  it("calculates Shannon entropy", () => {
    expect(shannonEntropy("aaaa")).toBe(0);
    expect(shannonEntropy("abcd")).toBe(2);
  });

  it("requires length, letters, digits, and the threshold", () => {
    expect(isHighEntropy("aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY")).toBe(true);
    expect(isHighEntropy("aaaaaaaaaaaaaaaaaaaaaaaa1")).toBe(false);
    expect(isHighEntropy("abcdefghijklmnopqrstuvwx")).toBe(false);
  });
});
