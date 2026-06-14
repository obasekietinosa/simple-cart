import {
  applyDiscount,
  validateDiscountIsValid,
} from "../discount/discount.js";
import { formatCurrency } from "../format-currency/format-currency.js";
import { Cart, Product } from "../types.js";

export const addItemToCart = (
  cart: Cart,
  product: Product,
  quantity: number,
): Cart => {
  if (cart.items.some((item) => item.product.id === product.id)) {
    throw new Error(
      `Product with id ${product.id} already exists in the cart. Use updateItemQuantity to update the quantity.`,
    );
  }
  validateQuantityIsInteger(quantity);
  if (product.discount) {
    validateDiscountIsValid(product.discount);
  }
  return {
    ...cart,
    items: [
      ...cart.items,
      {
        product: {
          ...product,
          discount: product.discount ? { ...product.discount } : undefined,
        },
        quantity,
      },
    ],
  };
};

export const removeItemFromCart = (cart: Cart, productId: string): Cart => {
  if (!cart.items.some((item) => item.product.id === productId)) {
    throw new Error(`Product with id ${productId} does not exist in the cart`);
  }
  return {
    ...cart,
    items: cart.items.filter((item) => item.product.id !== productId),
  };
};

export const updateItemQuantity = (
  cart: Cart,
  productId: string,
  quantity: number,
): Cart => {
  if (!cart.items.some((item) => item.product.id === productId)) {
    throw new Error(`Product with id ${productId} does not exist in the cart`);
  }
  validateQuantityIsInteger(quantity);
  return {
    ...cart,
    items: cart.items.map((item) =>
      item.product.id === productId
        ? {
            ...item,
            product: {
              ...item.product,
              discount: item.product.discount
                ? { ...item.product.discount }
                : undefined,
            },
            quantity,
          }
        : item,
    ),
  };
};

export const addCartDiscount = (cart: Cart, discountValue: number): Cart => {
  const discount = { value: discountValue };
  validateDiscountIsValid(discount);

  cart = { ...cart, items: [...cart.items] };
  cart.discount = discount;
  return cart;
};

export const getCartTotal = (cart: Cart): number =>
  cart.items.reduce((total, item) => {
    const discountedSubtotal =
      getCartItemSubtotal(cart, item.product) * item.quantity;
    return total + discountedSubtotal;
  }, 0);

/**
 * Gets the subtotal for a specific item in the cart disregarding quantity
 * but considering any applicable discounts.
 * We apply the discount on a unit level so that we can have an accurate
 * unit price to display to the shopper.
 */
const getCartItemSubtotal = (cart: Cart, product: Product): number => {
  const item = cart.items.find((item) => item.product.id === product.id);
  if (!item) {
    throw new Error("Product does not exist in cart");
  }
  const singleItemSubtotal = item.product.price;
  /**
   * Apply rounding here to avoid invalid minor units
   * This uses standard tounding, but we can change
   * this to round half to even if we want to
   * avoid upward bias in the long run.
   */
  return Math.round(
    applyDiscount(singleItemSubtotal, [cart.discount, item.product.discount]),
  );
};

/**
 * Display cart total as a human readable dollar amount,
 * rather than as the minor unit we've been using it as
 */
export const getCartTotalForDisplay = (cart: Cart): string =>
  formatCurrency(getCartTotal(cart));

const validateQuantityIsInteger = (quantity: number) => {
  if (
    !Number.isFinite(quantity) ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new Error("Quantity must be an integer at least 1");
  }
};
