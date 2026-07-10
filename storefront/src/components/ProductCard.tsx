"use client";

import Link from "next/link";
import { formatUzs, type Product } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useT } from "@/i18n/client";

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const t = useT();
  const hasDiscount = product.discount_percent > 0;

  return (
    <div className="group flex flex-col rounded-2xl border border-zinc-100 bg-white p-3 transition hover:shadow-md">
      <Link href={`/mahsulot/${product.slug}`}>
        <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-zinc-50">
          {hasDiscount && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
              -{product.discount_percent}%
            </span>
          )}
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-4 transition group-hover:scale-105"
          />
        </div>
      </Link>
      <span className="text-xs text-zinc-400">{product.brand}</span>
      <Link href={`/mahsulot/${product.slug}`}>
        <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium text-zinc-800 hover:text-blue-600">
          {product.name}
        </h3>
      </Link>
      <div className="mt-auto">
        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold text-zinc-900">{formatUzs(product.price)}</span>
          {product.old_price && (
            <span className="text-xs text-zinc-400 line-through">
              {formatUzs(product.old_price)}
            </span>
          )}
        </div>
        <button
          onClick={() => add(product)}
          className="mt-3 w-full rounded-full bg-blue-600 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95"
        >
          {t("product.addToCart")}
        </button>
      </div>
    </div>
  );
}
