"use client";

import { useCart } from "@/context/CartContext";

export default function CartCount() {
  const { count } = useCart();
  return (
    <span className="rounded-full bg-blue-600 px-1.5 text-xs text-white">{count}</span>
  );
}
