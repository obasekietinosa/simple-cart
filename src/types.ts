/**
 * Discount type represents a discount that can be applied to a product or cart.
 * The value is a percentsge for now, but I can see this becoming extensible to
 * support other discount types e.g fixed amount.
 */
export type Discount = {
  value: number;
};

export type Product = {
  id: string;
  name: string;
  // price as a minor unit ie kobo or cents or pennies,
  // this saves us some floating point headaches, although not all!
  price: number;
  category: string;
  discount?: Discount;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Cart = {
  items: CartItem[];
  discount?: Discount;
};
