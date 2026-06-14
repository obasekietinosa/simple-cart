import { describe, it, expect } from "vitest";
import { formatCurrency } from "./format-currency.js";

describe("Format Currency", () => {
  it("should format positive amounts correctly", () => {
    expect(formatCurrency(10000)).toBe("$100.00");
    expect(formatCurrency(1500)).toBe("$15.00");
    expect(formatCurrency(99)).toBe("$0.99");
    expect(formatCurrency(5)).toBe("$0.05");
  });

  it("should format zero correctly", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it.each([
    [-1000, "-$10.00"],
    [-50, "-$0.50"],
  ])("should format negative amounts correctly", (amount, expected) => {
    expect(formatCurrency(amount)).toBe(expected);
  });

  it("should format decimals by rounding to 2 decimal places", () => {
    expect(formatCurrency(123.4)).toBe("$1.23");
    expect(formatCurrency(123.6)).toBe("$1.24");
  });

  it.each([NaN, Infinity, -Infinity])(
    "should throw an error for non-finite amount: %s",
    (amount) => {
      expect(() => formatCurrency(amount)).toThrow(
        "Amount must be a finite number",
      );
    },
  );
});
