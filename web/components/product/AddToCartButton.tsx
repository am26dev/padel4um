"use client";

import { Icon } from "@/lib/icons";
import { useCart } from "@/components/cart/CartProvider";

export function AddToCartButton({
  id,
  qty = 1,
  color,
  size,
  className,
  children,
}: {
  id: string;
  qty?: number;
  color?: string | null;
  size?: string | null;
  className?: string;
  children?: React.ReactNode;
}) {
  const { add } = useCart();
  return (
    <button className={className} onClick={() => add(id, qty, { color, size })}>
      {children ?? (
        <>
          <Icon name="cart" /> Adicionar ao carrinho
        </>
      )}
    </button>
  );
}
