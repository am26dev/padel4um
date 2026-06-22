export type CartItem = {
  key: string;
  id: string;
  qty: number;
  color: string | null;
  size: string | null;
};

export const CART_KEY = "p4um_cart";
