export type Variant = {
  id: number;
  color: string;
  storage: string;
  sku: string;
  price: string;
  old_price: string | null;
  stock: number;
  label: string;
  discount_percent: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  brand: string;
  category: string;
  price: string;
  old_price: string | null;
  discount_percent: number;
  image: string;
  description: string;
  in_stock?: boolean;
  variants?: Variant[];
};

export type Category = { id: number; name: string; slug: string };
export type Brand = { id: number; name: string; slug: string };

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

const API_URL = process.env.API_URL ?? "http://localhost:8000";

const EMPTY: Paginated<Product> = { count: 0, next: null, previous: null, results: [] };

export async function fetchProducts(
  params: Record<string, string | undefined> = {},
): Promise<Paginated<Product>> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) qs.set(key, value);
  }
  try {
    const res = await fetch(`${API_URL}/api/products/?${qs.toString()}`, { cache: "no-store" });
    if (!res.ok) return EMPTY;
    return (await res.json()) as Paginated<Product>;
  } catch {
    return EMPTY;
  }
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/api/products/${slug}/`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as Product;
  } catch {
    return null;
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/api/categories/`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as Category[];
  } catch {
    return [];
  }
}

export async function fetchBrands(): Promise<Brand[]> {
  try {
    const res = await fetch(`${API_URL}/api/brands/`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as Brand[];
  } catch {
    return [];
  }
}

export function formatUzs(value: string | number): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(n)) return "";
  return new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " so'm";
}
