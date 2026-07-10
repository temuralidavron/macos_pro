const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";

export type OrderPayload = {
  full_name: string;
  phone: string;
  address: string;
  payment_method: string;
  items: { product: number; variant: number | null; qty: number }[];
};

export async function createOrder(
  payload: OrderPayload,
): Promise<{ ok: boolean; number?: string; error?: string }> {
  try {
    const res = await fetch(`${API}/api/orders/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: await res.text() };
    const data = (await res.json()) as { number: string };
    return { ok: true, number: data.number };
  } catch {
    return { ok: false, error: "Tarmoq xatosi" };
  }
}

export async function payOrder(number: string): Promise<boolean> {
  try {
    const res = await fetch(`${API}/api/orders/${number}/pay/`, { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}
