import Link from "next/link";
import CartCount from "@/components/CartCount";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getT } from "@/i18n/server";

const CATEGORIES = [
  { key: "nav.phones", slug: "smartfonlar" },
  { key: "nav.laptops", slug: "noutbuklar" },
  { key: "nav.tablets", slug: "planshetlar" },
  { key: "nav.watches", slug: "soatlar" },
  { key: "nav.audio", slug: "quloqchinlar" },
];

export default async function Header() {
  const t = await getT();

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-zinc-900 text-zinc-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs">
          <span>{t("header.delivery")}</span>
          <div className="flex items-center gap-4">
            <span>+998 78 777 20 20</span>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight text-zinc-900">
          elektro<span className="text-blue-600">.</span>
        </Link>
        <form action="/catalog" className="max-w-xl flex-1">
          <input
            type="search"
            name="q"
            placeholder={t("header.search")}
            className="w-full rounded-full border border-zinc-200 bg-zinc-50 px-5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </form>
        <div className="ml-auto flex items-center gap-5 text-sm text-zinc-700">
          <a href="#" className="hover:text-blue-600">
            {t("header.login")}
          </a>
          <Link href="/savat" className="flex items-center gap-1 hover:text-blue-600">
            {t("header.cart")}
            <CartCount />
          </Link>
        </div>
      </div>

      <nav className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-3 text-sm text-zinc-600">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/catalog?category=${c.slug}`}
              className="whitespace-nowrap hover:text-blue-600"
            >
              {t(c.key)}
            </Link>
          ))}
          <Link href="/catalog" className="whitespace-nowrap font-medium text-blue-600">
            {t("header.all")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
