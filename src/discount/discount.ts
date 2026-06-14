import { Discount } from "../types.js";

export const applyDiscount = (
  price: number,
  discounts: Array<Discount | undefined>,
): number => price - getTotalDiscountAmount(price, discounts);

const getTotalDiscountAmount = (
  price: number,
  discounts: Array<Discount | undefined>,
): number => {
  const totalDiscountValue = discounts.reduce((acc, discount) => {
    if (discount) {
      validateDiscountIsValid(discount);
      return acc + discount.value;
    }
    return acc;
  }, 0);

  /**
   * Some facts about discounts in this system:
   * - They are percentage based
   * - They are additive
   * - They can be defined on the product or on the cart
   *
   * This means we can havea total discount value greater than 1 (100%).
   * In such cases, we cap the total discount to 1 to avoid negative pricing,
   * while not throwing an error.
   *
   * This is especially important since discounts can be defined on the product
   * or on the cart, which makes validation of the total discount value difficult at the
   * time of adding the discount.
   */
  const totalDiscount = Math.min(totalDiscountValue, 1);

  return price * totalDiscount;
};

export const validateDiscountIsValid = (discount: Discount) => {
  if (
    discount.value < 0 ||
    discount.value > 1 ||
    !Number.isFinite(discount.value)
  ) {
    throw new Error(
      "Discount value must be between 0 and 1 for percentage discounts.",
    );
  }
};
