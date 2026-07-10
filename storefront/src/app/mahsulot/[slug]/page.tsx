import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductBuyBox from "@/components/ProductBuyBox";
import { fetchProduct } from "@/lib/api";
import { getT } from "@/i18n/server";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) notFound();

  const t = await getT();

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-6 text-sm text-zinc-500">
          <Link href="/" className="hover:text-blue-600">
            {t("detail.home")}
          </Link>
          <span className="mx-2">/</span>
          <Link href="/catalog" className="hover:text-blue-600">
            {t("detail.catalog")}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-zinc-800">{product.name}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-2">
          <div className="flex items-center justify-center rounded-3xl bg-zinc-50 p-10">
            <img src={product.image} alt={product.name} className="max-h-96 w-full object-contain" />
          </div>

          <div>
            <span className="text-sm text-zinc-400">{product.brand}</span>
            <h1 className="mt-1 text-3xl font-bold text-zinc-900">{product.name}</h1>

            <ProductBuyBox product={product} />

            {product.description && <p className="mt-6 text-zinc-600">{product.description}</p>}

            <ul className="mt-8 space-y-2 border-t border-zinc-100 pt-6 text-sm text-zinc-600">
              <li>✓ {t("detail.warranty1")}</li>
              <li>✓ {t("detail.warranty2")}</li>
              <li>✓ {t("detail.warranty3")}</li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
