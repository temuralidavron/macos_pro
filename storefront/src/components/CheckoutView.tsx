"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatUzs } from "@/lib/api";
import { createOrder, payOrder } from "@/lib/orders";
import { useT } from "@/i18n/client";

export default function CheckoutView() {
  const { items, total, count, clear } = useCart();
  const t = useT();
  const [form, setForm] = useState({ full_name: "", phone: "", address: "", payment_method: "mock" });
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (orderNumber) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
          ✓
        </div>
        <h1 className="mt-4 text-2xl font-bold text-zinc-900">{t("checkout.successTitle")}</h1>
        <p className="mt-2 text-zinc-600">
          {t("checkout.successNumber")} <span className="font-semibold">{orderNumber}</span>
        </p>
        <p className="mt-1 text-sm text-zinc-500">{t("checkout.successContact")}</p>
        <Link
          href="/catalog"
          className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t("checkout.successContinue")}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-lg text-zinc-500">{t("checkout.empty")}</p>
        <Link
          href="/catalog"
          className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t("checkout.toCatalog")}
        </Link>
      </div>
    );
  }

  const paymentOptions = [
    { value: "mock", label: t("checkout.payOnline") },
    { value: "cash", label: t("checkout.payCash") },
  ];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.full_name || !form.phone || !form.address) {
      setError(t("checkout.fill"));
      return;
    }
    setSubmitting(true);
    const res = await createOrder({
      ...form,
      items: items.map((i) => ({ product: i.productId, variant: i.variantId, qty: i.qty })),
    });
    if (res.ok && res.number && form.payment_method === "mock") {
      await payOrder(res.number);
    }
    setSubmitting(false);
    if (!res.ok) {
      setError(t("checkout.error"));
      return;
    }
    clear();
    setOrderNumber(res.number ?? "—");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900">{t("checkout.title")}</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={submit} className="space-y-4 lg:col-span-2">
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <div>
            <label className="mb-1 block text-sm text-zinc-600">{t("checkout.name")}</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-600">{t("checkout.phone")}</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123 45 67"
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-600">{t("checkout.address")}</label>
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-600">{t("checkout.payment")}</label>
            <div className="space-y-2">
              {paymentOptions.map((o) => (
                <label
                  key={o.value}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200 p-3 text-sm"
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={form.payment_method === o.value}
                    onChange={() => setForm({ ...form, payment_method: o.value })}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? t("checkout.submitting") : t("checkout.submit")}
          </button>
        </form>

        <div className="h-fit rounded-2xl border border-zinc-100 bg-zinc-50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">
            {t("checkout.order")} ({count})
          </h2>
          <div className="space-y-2">
            {items.map((i) => (
              <div key={i.key} className="flex justify-between text-sm text-zinc-600">
                <span>
                  {i.name}
                  {i.label ? ` · ${i.label}` : ""} × {i.qty}
                </span>
                <span>{formatUzs(parseFloat(i.price) * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-zinc-200 pt-4 text-lg font-bold text-zinc-900">
            <span>{t("cart.total")}</span>
            <span>{formatUzs(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
