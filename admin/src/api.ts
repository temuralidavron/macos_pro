const API = import.meta.env.VITE_API_URL ?? "http://localhost:8001";
const TOKEN_KEY = "admin_token";

export type Product = {
  id: number;
  name: string;
  slug: string;
  brand: number;
  category: number;
  brand_name: string;
  category_name: string;
  price: string;
  old_price: string | null;
  discount_percent: number;
  image: string;
  description: string;
  is_active: boolean;
  created_at: string;
};

export type Option = { id: number; name: string; slug: string };

export type ProductPayload = {
  name: string;
  brand: number;
  category: number;
  price: string;
  old_price: string | null;
  image: string;
  description: string;
  is_active: boolean;
};

type Paginated<T> = { count: number; results: T[] };

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function login(username: string, password: string): Promise<boolean> {
  const res = await fetch(`${API}/api/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { access: string };
  localStorage.setItem(TOKEN_KEY, data.access);
  return true;
}

export async function listProducts(): Promise<Product[]> {
  const res = await fetch(`${API}/api/admin/products/?page_size=100`, { headers: authHeaders() });
  if (res.status === 401) throw new Error("unauthorized");
  const data = (await res.json()) as Paginated<Product>;
  return data.results;
}

export async function listCategories(): Promise<Option[]> {
  const res = await fetch(`${API}/api/categories/`);
  return (await res.json()) as Option[];
}

export async function listBrands(): Promise<Option[]> {
  const res = await fetch(`${API}/api/brands/`);
  return (await res.json()) as Option[];
}

export async function createProduct(payload: ProductPayload): Promise<Response> {
  return fetch(`${API}/api/admin/products/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
}

export async function updateProduct(id: number, payload: ProductPayload): Promise<Response> {
  return fetch(`${API}/api/admin/products/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
}

export async function deleteProduct(id: number): Promise<Response> {
  return fetch(`${API}/api/admin/products/${id}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}

export type OrderItem = {
  id: number;
  name: string;
  price: string;
  qty: number;
  subtotal: string;
};

export type Order = {
  id: number;
  number: string;
  full_name: string;
  phone: string;
  address: string;
  payment_method: string;
  status: string;
  status_display: string;
  total: string;
  created_at: string;
  items: OrderItem[];
};

export const ORDER_STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "Kutilmoqda" },
  { value: "paid", label: "To'landi" },
  { value: "shipped", label: "Jo'natildi" },
  { value: "completed", label: "Yakunlandi" },
  { value: "cancelled", label: "Bekor qilindi" },
];

export async function listOrders(): Promise<Order[]> {
  const res = await fetch(`${API}/api/admin/orders/?page_size=100`, { headers: authHeaders() });
  if (res.status === 401) throw new Error("unauthorized");
  const data = (await res.json()) as Paginated<Order>;
  return data.results;
}

export async function updateOrderStatus(id: number, status: string): Promise<Response> {
  return fetch(`${API}/api/admin/orders/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ status }),
  });
}
