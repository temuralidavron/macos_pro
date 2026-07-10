import { useEffect, useState } from "react";
import { listOrders, updateOrderStatus, ORDER_STATUSES, type Order } from "./api";

function formatUzs(value: string): string {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return value;
  return new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " so'm";
}

export default function OrdersPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      setOrders(await listOrders());
    } catch {
      setError("Buyurtmalarni yuklab bo'lmadi");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(id: number, status: string) {
    const res = await updateOrderStatus(id, status);
    if (res.ok) load();
  }

  return (
    <div className="layout" style={{ gridTemplateColumns: "1fr" }}>
      <div className="panel">
        <h2>Buyurtmalar ({orders.length})</h2>
        {error && <div className="error">{error}</div>}
        <table>
          <thead>
            <tr>
              <th>Raqam</th>
              <th>Mijoz</th>
              <th>Telefon</th>
              <th>Mahsulotlar</th>
              <th>Jami</th>
              <th>Sana</th>
              <th>Holat</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.number}</td>
                <td>{o.full_name}</td>
                <td>{o.phone}</td>
                <td style={{ maxWidth: 220, fontSize: 12, color: "#6b7280" }}>
                  {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
                </td>
                <td>{formatUzs(o.total)}</td>
                <td>{new Date(o.created_at).toLocaleDateString("ru-RU")}</td>
                <td>
                  <select
                    value={o.status}
                    onChange={(e) => changeStatus(o.id, e.target.value)}
                    style={{
                      padding: "5px 8px",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      fontSize: 13,
                    }}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "#6b7280", padding: 20 }}>
                  Hozircha buyurtma yo&apos;q
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
