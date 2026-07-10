"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatUzs, type Product, type Variant } from "@/lib/api";
import { useT } from "@/i18n/client";

export default function ProductBuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const t = useT();
  const variants = product.variants ?? [];
  const [selected, setSelected] = useState<Variant | null>(
    variants.find((v) => v.stock > 0) ?? variants[0] ?? null,
  );
  const [added, setAdded] = useState(false);

  const price = selected ? selected.price : product.price;
  const oldPrice = selected ? selected.old_price : product.old_price;
  const discount = selected ? selected.discount_percent : product.discount_percent;
  const outOfStock = selected ? selected.stock === 0 : false;

  const handleAdd = () => {
    if (outOfStock) return;
    add(product, selected);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div>
      <div className="mt-4 flex items-center gap-3">
        <span className="text-3xl font-bold text-zinc-900">{formatUzs(price)}</span>
        {oldPrice && <span className="text-lg text-zinc-400 line-through">{formatUzs(oldPrice)}</span>}
        {discount > 0 && (
          <span className="rounded-full bg-red-500 px-2 py-0.5 text-sm font-semibold text-white">
            -{discount}%
          </span>
        )}
      </div>

      {variants.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm text-zinc-600">{t("buy.selectVariant")}</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const isSelected = selected?.id === v.id;
              const disabled = v.stock === 0;
              return (
                <button
                  key={v.id}
                  onClick={() => setSelected(v)}
                  className={
                    "rounded-xl border px-4 py-2 text-sm transition " +
                    (isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700 "
                      : "border-zinc-200 text-zinc-700 hover:border-zinc-400 ") +
                    (disabled ? "opacity-50" : "")
                  }
                >
                  {v.label}
                  {disabled && <span className="ml-1 text-xs text-red-500">{t("buy.unavailable")}</span>}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm">
            {outOfStock ? (
              <span className="text-red-500">{t("buy.outOfStock")}</span>
            ) : (
              <span className="text-green-600">
                {t("buy.inStock")}
                {selected ? ` — ${selected.stock} ${t("buy.pcs")}` : ""}
              </span>
            )}
          </p>
        </div>
      )}

      <div className="mt-8 flex gap-3">
        <button
          onClick={handleAdd}
          disabled={outOfStock}
          className="rounded-full bg-blue-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
        >
          {added ? t("buy.added") : t("buy.addToCart")}
        </button>
        <button className="rounded-full border border-zinc-300 px-8 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50">
          {t("buy.installment")}
        </button>
      </div>
    </div>
  );
}
