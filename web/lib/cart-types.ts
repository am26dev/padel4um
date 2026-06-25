export type CartItem = {
  key: string;
  id: string;
  qty: number;
  color: string | null;
  size: string | null;
  name?: string;
  price?: number;
  img?: string;
};

export const CART_KEY = "p4um_cart";
