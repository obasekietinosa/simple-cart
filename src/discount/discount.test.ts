import { describe, it, expect, beforeEach } from "vitest";
import { applyDiscount } from "./discount.js";
import { Discount } from "../types.js";

describe("Apply Discount", () => {
  it("should return the full price if no discounts are provided", () => {
    expect(applyDiscount(10000, [])).toBe(10000);
  });

  it("should correctly apply a single discount", () => {
    const discounts: Discount[] = [{ value: 0.1 }];
    expect(applyDiscount(10000, discounts)).toBe(9000);
  });

  it("should handle undefined discounts gracefully", () => {
    const discounts: Array<Discount | undefined> = [{ value: 0.1 }, undefined];
    expect(applyDiscount(10000, discounts)).toBe(9000);
  });

  it("should correctly apply multiple discounts additively", () => {
    const discounts: Discount[] = [{ value: 0.1 }, { value: 0.15 }];
    expect(applyDiscount(10000, discounts)).toBe(7500); // 25% total discount
  });

  it("should return 0 if total discount is 100%", () => {
    const discounts: Discount[] = [{ value: 0.4 }, { value: 0.6 }];
    expect(applyDiscount(10000, discounts)).toBe(0);
  });

  it.each([[-0.6], [NaN], [Infinity], [-Infinity]])(
    "should throw an error if an individual discount is %j which is invalid",
    (discountValue) => {
      const discounts: Discount[] = [{ value: discountValue }];
      expect(() => applyDiscount(10000, discounts)).toThrow(
        "Discount value must be between 0 and 1 for percentage discounts.",
      );
    },
  );

  it("should cap applied discount at 100% if the sum of discounts is greater than 1", () => {
    const discounts: Discount[] = [{ value: 0.6 }, { value: 0.5 }];
    expect(applyDiscount(10000, discounts)).toBe(0); // 110% total discount, capped at 100%
  });
});
