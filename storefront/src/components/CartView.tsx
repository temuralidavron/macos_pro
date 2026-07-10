"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatUzs } from "@/lib/api";
import { useT } from "@/i18n/client";

export default function CartView() {
  const { items, remove, setQty, total, clear, count } = useCart();
  const t = useT();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-lg text-zinc-500">{t("cart.empty")}</p>
        <Link
          href="/catalog"
          className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t("cart.start")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900">
        {t("cart.title")} ({count})
      </h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-4 rounded-2xl border border-zinc-100 p-4"
            >
              <img src={item.image} alt={item.name} className="h-20 w-20 object-contain" />
              <div className="flex-1">
                <Link href={`/mahsulot/${item.slug}`} className="font-medium hover:text-blue-600">
                  {item.name}
                </Link>
                {item.label && <p className="text-xs text-zinc-400">{item.label}</p>}
                <p className="text-sm text-zinc-500">{formatUzs(item.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQty(item.key, item.qty - 1)}
                  className="h-8 w-8 rounded-full border border-zinc-200 hover:bg-zinc-50"
                >
                  −
                </button>
                <span className="w-6 text-center">{item.qty}</span>
                <button
                  onClick={() => setQty(item.key, item.qty + 1)}
                  className="h-8 w-8 rounded-full border border-zinc-200 hover:bg-zinc-50"
                >
                  +
                </button>
              </div>
              <div className="w-32 text-right font-semibold text-zinc-900">
                {formatUzs(parseFloat(item.price) * item.qty)}
              </div>
              <button
                onClick={() => remove(item.key)}
                className="text-zinc-400 hover:text-red-500"
                aria-label="x"
              >
                ✕
              </button>
            </div>
          ))}
          <button onClick={clear} className="text-sm text-zinc-500 hover:text-red-500">
            {t("cart.clear")}
          </button>
        </div>

        <div className="h-fit rounded-2xl border border-zinc-100 bg-zinc-50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">{t("cart.order")}</h2>
          <div className="flex justify-between border-b border-zinc-200 pb-3 text-sm text-zinc-600">
            <span>
              {t("cart.products")} ({count})
            </span>
            <span>{formatUzs(total)}</span>
          </div>
          <div className="flex justify-between py-4 text-lg font-bold text-zinc-900">
            <span>{t("cart.total")}</span>
            <span>{formatUzs(total)}</span>
          </div>
          <Link
            href="/checkout"
            className="block w-full rounded-full bg-blue-600 py-3 text-center font-semibold text-white hover:bg-blue-700"
          >
            {t("cart.checkout")}
          </Link>
        </div>
      </div>
    </div>
  );
}
