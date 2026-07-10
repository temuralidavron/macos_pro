import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import SortSelect from "@/components/SortSelect";
import { fetchBrands, fetchCategories, fetchProducts } from "@/lib/api";
import { getT } from "@/i18n/server";

const PAGE_SIZE = 12;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const t = await getT();
  const category = first(sp.category);
  const brand = first(sp.brand);
  const q = first(sp.q);
  const ordering = first(sp.ordering) ?? "new";
  const page = first(sp.page) ?? "1";

  const [data, categories, brands] = await Promise.all([
    fetchProducts({ category, brand, q, ordering, page, page_size: String(PAGE_SIZE) }),
    fetchCategories(),
    fetchBrands(),
  ]);

  const currentPage = parseInt(page, 10) || 1;
  const totalPages = Math.max(1, Math.ceil(data.count / PAGE_SIZE));

  const buildHref = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = { category, brand, q, ordering, ...overrides };
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/catalog?${query}` : "/catalog";
  };

  const linkClass = (active: boolean) =>
    active ? "font-medium text-blue-600" : "text-zinc-600 hover:text-blue-600";

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">{t("catalog.title")}</h1>
            <p className="text-sm text-zinc-500">
              {data.count} {t("catalog.products")}
            </p>
          </div>
          <SortSelect current={ordering} />
        </div>

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-zinc-900">{t("catalog.category")}</h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link href={buildHref({ category: undefined, page: undefined })} className={linkClass(!category)}>
                    {t("catalog.all")}
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={buildHref({ category: c.slug, page: undefined })} className={linkClass(category === c.slug)}>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-zinc-900">{t("catalog.brand")}</h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link href={buildHref({ brand: undefined, page: undefined })} className={linkClass(!brand)}>
                    {t("catalog.all")}
                  </Link>
                </li>
                {brands.map((b) => (
                  <li key={b.id}>
                    <Link href={buildHref({ brand: b.slug, page: undefined })} className={linkClass(brand === b.slug)}>
                      {b.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div>
            {data.results.length === 0 ? (
              <p className="rounded-xl bg-zinc-50 p-10 text-center text-zinc-500">{t("catalog.empty")}</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {data.results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={buildHref({ page: String(p) })}
                    className={
                      p === currentPage
                        ? "rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white"
                        : "rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-zinc-600 hover:border-blue-500"
                    }
                  >
                    {p}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
