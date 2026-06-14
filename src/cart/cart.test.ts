import { describe, it, expect, beforeEach } from "vitest";
import { Cart, Product } from "../types";
import {
  addItemToCart,
  removeItemFromCart,
  updateItemQuantity,
  addCartDiscount,
  getCartTotal,
  getCartTotalForDisplay,
} from "./cart.js";

const products: Product[] = [
  {
    id: "1",
    name: "Laptop",
    price: 140000,
    category: "Computers",
  },
  {
    id: "2",
    name: "Monitor",
    price: 18500,
    category: "Computers",
  },
  {
    id: "3",
    name: "Keyboard",
    price: 15000,
    discount: { value: 0.1 },
    category: "Computers",
  },
  {
    id: "4",
    name: "Jacket",
    price: 1950,
    discount: { value: 0.15 },
    category: "Clothing",
  },
  {
    id: "5",
    name: "Microwave",
    price: 25000,
    discount: { value: 0.2 },
    category: "Kitchen Appliances",
  },
];

const getFreshTestCart = (): Cart => ({
  items: [
    {
      product: products[0],
      quantity: 2,
    },
    {
      product: products[1],
      quantity: 1,
    },
  ],
  discount: { value: 0 },
});

describe("Add item to cart", () => {
  it("should add a new item to the cart", () => {
    const cart: Cart = { items: [] };
    const productToAdd = products[0];
    const updatedCart = addItemToCart(cart, productToAdd, 2);
    expect(updatedCart.items).toHaveLength(1);
    expect(updatedCart.items[0].product).toEqual(productToAdd);
    expect(updatedCart.items[0].quantity).toBe(2);
  });

  it("should throw an error if the product already exists in the cart", () => {
    const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
    const productToAdd = products[0];
    expect(() => addItemToCart(cart, productToAdd, 2)).toThrow(
      `Product with id ${productToAdd.id} already exists in the cart. Use updateItemQuantity to update the quantity.`,
    );
  });

  it.each([0, -1, NaN, 1.5, Infinity, -Infinity])(
    "should throw an error if the quantity is %d which is an invalid quantity",
    (quantity) => {
      const cart: Cart = { items: [] };
      const productToAdd = products[0];
      expect(() => addItemToCart(cart, productToAdd, quantity)).toThrow(
        "Quantity must be an integer at least 1",
      );
    },
  );

  it.each([NaN, Infinity, -Infinity, -0.2, 1.2])(
    "should throw an error if the product has an invalid discount value %d",
    (discountValue) => {
      const cart: Cart = { items: [] };
      const productToAdd: Product = {
        id: "test-invalid-discount",
        name: "Test",
        price: 100,
        category: "Test",
        discount: { value: discountValue },
      };
      expect(() => addItemToCart(cart, productToAdd, 1)).toThrow(
        "Discount value must be between 0 and 1 for percentage discounts.",
      );
    },
  );
});

describe("Update cart item", () => {
  it("should update the quantity of an existing item in the cart", () => {
    const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
    const updatedCart = updateItemQuantity(cart, products[0].id, 3);
    expect(updatedCart.items[0].quantity).toBe(3);
  });

  it("should throw an error if the product does not exist in the cart", () => {
    const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
    const nonExistingProduct = products[1];
    expect(() => updateItemQuantity(cart, nonExistingProduct.id, 3)).toThrow(
      `Product with id ${nonExistingProduct.id} does not exist in the cart`,
    );
  });

  it.each([0, -1, NaN, 1.5, Infinity, -Infinity])(
    "should throw an error if the quantity is %d which is an invalid quantity",
    (quantity) => {
      const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
      expect(() => updateItemQuantity(cart, products[0].id, quantity)).toThrow(
        "Quantity must be an integer at least 1",
      );
    },
  );
});

describe("Remove item from cart", () => {
  it("should remove an existing item from the cart", () => {
    const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
    const updatedCart = removeItemFromCart(cart, products[0].id);
    expect(updatedCart.items).toHaveLength(0);
  });

  it("should throw an error if the product does not exist in the cart", () => {
    const cart: Cart = { items: [{ product: products[0], quantity: 1 }] };
    const nonExistingProductId = products[1].id;
    expect(() => removeItemFromCart(cart, nonExistingProductId)).toThrow(
      `Product with id ${nonExistingProductId} does not exist in the cart`,
    );
  });
});

describe("Add cart discount", () => {
  it("should add a discount to the cart", () => {
    const cart: Cart = { items: [], discount: undefined };
    const updatedCart = addCartDiscount(cart, 0.1);
    expect(updatedCart.discount).toEqual({ value: 0.1 });
  });

  it("should replace an existing discount in the cart", () => {
    const cart: Cart = { items: [], discount: { value: 0.1 } };
    const updatedCart = addCartDiscount(cart, 0.2);
    expect(updatedCart.discount).toEqual({ value: 0.2 });
  });

  it.each([-0.1, 1.1, NaN, Infinity, -Infinity])(
    "should throw an error if the discount value is less than 0 or greater than 1 or not finite",
    (discountValue) => {
      const cart: Cart = { items: [], discount: undefined };
      expect(() => addCartDiscount(cart, discountValue)).toThrow(
        "Discount value must be between 0 and 1 for percentage discounts.",
      );
    },
  );
});

describe("Get Cart Total", () => {
  it("should calculate the total price of items in the cart", () => {
    const cart = getFreshTestCart();
    const total = getCartTotal(cart);
    expect(total).toBe(298500); // (140000 * 2) + (18500 * 1)
  });

  it("should return 0 for an empty cart", () => {
    const cart = { items: [], discount: undefined };
    const total = getCartTotal(cart);
    expect(total).toBe(0);
  });

  it("should calculate total price applying both item-level and cart-level discounts additively", () => {
    const cart: Cart = {
      items: [
        { product: products[2], quantity: 1 }, // Keyboard with 10% discount
        { product: products[4], quantity: 1 }, // Microwave with 20% discount
      ],
      discount: { value: 0.1 }, // Cart-level discount of 10%
    };
    const total = getCartTotal(cart);
    // Keyboard: 15000 * (1 - (0.1 + 0.1)) = 15000 * 0.8 = 12000
    // Microwave: 25000 * (1 - (0.2 + 0.1)) = 25000 * 0.7 = 17500
    // Total = 12000 + 17500 = 29500
    expect(total).toBe(29500);
  });

  it("should calculate total price applying both item-level and cart-level discounts additively when there are fractions", () => {
    const cart: Cart = {
      items: [
        { product: products[3], quantity: 1 }, // Jacket with 15% discount
      ],
      discount: { value: 0.1 }, // Cart-level discount of 10%
    };
    const total = getCartTotal(cart);
    // Jacket: 1950 * (1 - (0.15 + 0.1)) = 1950 * 0.75 = 14625
    // Total = 1463 (rounded to nearest whole number)
    expect(total).toBe(1463);
  });

  it("should calculate total price applying both item-level and cart-level discounts additively when there are fractions with multiple items", () => {
    const cart: Cart = {
      items: [
        { product: products[3], quantity: 2 }, // Jacket with 15% discount
      ],
      discount: { value: 0.1 }, // Cart-level discount of 10%
    };
    const total = getCartTotal(cart);
    // Jacket: 1950 * (1 - (0.15 + 0.1)) = 1950 * 0.75 = 14625
    // Total = 1463 (rounded to nearest whole number)
    // Total for 2 jackets = 1463 * 2 = 2926
    expect(total).toBe(2926);
  });

  it("should cap the total discount at 100% when product discount is 80% and cart discount is 40%", () => {
    const product: Product = {
      id: "capped-test",
      name: "High Discount Item",
      price: 1000,
      discount: { value: 0.8 },
      category: "Test",
    };
    const cart: Cart = {
      items: [{ product, quantity: 1 }],
      discount: { value: 0.4 },
    };
    const total = getCartTotal(cart);
    expect(total).toBe(0);
  });
});

describe("Get Cart Total For Display", () => {
  it("returns formatted display total for a single item with per-unit rounding", () => {
    const cart: Cart = {
      items: [{ product: products[3], quantity: 1 }],
      discount: { value: 0.1 },
    };
    const display = getCartTotalForDisplay(cart);
    expect(display).toBe("$14.63");
  });

  it("returns formatted display total for multiple items (round per unit then sum)", () => {
    const cart: Cart = {
      items: [{ product: products[3], quantity: 2 }],
      discount: { value: 0.1 },
    };
    const display = getCartTotalForDisplay(cart);
    expect(display).toBe("$29.26");
  });
});

describe("Cart Immutability", () => {
  it("should not mutate the original cart object or items array when adding an item", () => {
    const cart = getFreshTestCart();
    const originalItems = cart.items;
    const updatedCart = addItemToCart(cart, products[2], 1);
    expect(updatedCart).not.toBe(cart);
    expect(updatedCart.items).not.toBe(originalItems);
  });

  it("should not mutate the original cart object or items array when removing an item", () => {
    const cart = getFreshTestCart();
    const originalItems = cart.items;
    const updatedCart = removeItemFromCart(cart, products[0].id);
    expect(updatedCart).not.toBe(cart);
    expect(updatedCart.items).not.toBe(originalItems);
  });

  it("should not mutate the original cart object or items array when updating item quantity", () => {
    const cart = getFreshTestCart();
    const originalItems = cart.items;
    const updatedCart = updateItemQuantity(cart, products[0].id, 5);
    expect(updatedCart).not.toBe(cart);
    expect(updatedCart.items).not.toBe(originalItems);
  });

  it("should not mutate the original cart object or items array when adding a cart discount", () => {
    const cart = getFreshTestCart();
    const originalItems = cart.items;
    const updatedCart = addCartDiscount(cart, 0.5);
    expect(updatedCart).not.toBe(cart);
    expect(updatedCart.items).not.toBe(originalItems);
  });
});

describe("Product Mutation After Add", () => {
  it("should not affect the cart when changing product.price after adding it", () => {
    const cart: Cart = { items: [] };
    const product: Product = {
      id: "99",
      name: "Dynamic Product",
      price: 1000,
      category: "Test",
    };
    const updatedCart = addItemToCart(cart, product, 2);
    product.price = 5000;
    expect(updatedCart.items[0].product.price).toBe(1000);
    expect(getCartTotal(updatedCart)).toBe(2000);
  });
});
