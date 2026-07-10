import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { fetchProducts } from "@/lib/api";
import { getT } from "@/i18n/server";

export default async function Home() {
  const t = await getT();
  const { results: products } = await fetchProducts({ page_size: "10", ordering: "new" });

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4">
        <section className="my-6 overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 to-zinc-700 px-8 py-14 md:px-14 md:py-20">
          <p className="text-sm font-medium text-blue-300">{t("home.new")}</p>
          <h1 className="mt-2 max-w-md text-4xl font-bold text-white md:text-5xl">iPhone 16 Pro</h1>
          <p className="mt-3 max-w-sm text-zinc-300">{t("home.heroSub")}</p>
          <Link
            href="/catalog"
            className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
          >
            {t("home.buy")}
          </Link>
        </section>

        <section className="mt-12">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold text-zinc-900">{t("home.popular")}</h2>
            <Link href="/catalog" className="text-sm text-blue-600 hover:underline">
              {t("home.all")}
            </Link>
          </div>

          {products.length === 0 ? (
            <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">{t("home.empty")}</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
