import { describe, it, expect } from "vitest";
import { formatPLN, formatPercent } from "@/lib/utils/format";

describe("formatPLN", () => {
  it("formats 10000 as Polish currency without decimals", () => {
    // Intl in Node uses non-breaking space as thousands separator
    const result = formatPLN(10_000);
    expect(result).toMatch(/10[\s\u00A0]000/);
    expect(result).toContain("zł");
  });

  it("formats 0 as 0 zł", () => {
    expect(formatPLN(0)).toMatch(/0/);
    expect(formatPLN(0)).toContain("zł");
  });

  it("formats negative values", () => {
    const result = formatPLN(-500);
    expect(result).toMatch(/-/);
    expect(result).toContain("zł");
  });
});

describe("formatPercent", () => {
  it("formats 0.045 as '4,50%' (default 2 decimals)", () => {
    expect(formatPercent(0.045)).toBe("4,50%");
  });

  it("formats 0.1 as '10,00%'", () => {
    expect(formatPercent(0.1)).toBe("10,00%");
  });

  it("respects custom decimals parameter", () => {
    expect(formatPercent(0.045, 1)).toBe("4,5%");
  });

  it("formats 0 as '0,00%'", () => {
    expect(formatPercent(0)).toBe("0,00%");
  });
});
