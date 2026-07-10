"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/client";

export default function LanguageSwitcher() {
  const router = useRouter();
  const locale = useLocale();

  function setLocale(value: string) {
    document.cookie = `locale=${value}; path=/; max-age=31536000`;
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1 text-sm">
      <button
        onClick={() => setLocale("uz")}
        className={locale === "uz" ? "font-semibold text-blue-600" : "text-zinc-500 hover:text-zinc-800"}
      >
        UZ
      </button>
      <span className="text-zinc-300">|</span>
      <button
        onClick={() => setLocale("ru")}
        className={locale === "ru" ? "font-semibold text-blue-600" : "text-zinc-500 hover:text-zinc-800"}
      >
        RU
      </button>
    </div>
  );
}
