import { getT } from "@/i18n/server";

export default async function Footer() {
  const t = await getT();

  return (
    <footer className="mt-16 border-t border-zinc-100 bg-zinc-50">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 text-sm md:grid-cols-4">
        <div>
          <div className="text-lg font-bold text-zinc-900">
            elektro<span className="text-blue-600">.</span>
          </div>
          <p className="mt-3 text-zinc-500">{t("footer.tagline")}</p>
        </div>
        <div>
          <h4 className="font-semibold text-zinc-800">{t("footer.company")}</h4>
          <ul className="mt-3 space-y-2 text-zinc-500">
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.about")}</a>
            </li>
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.service")}</a>
            </li>
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.installment")}</a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-zinc-800">{t("footer.help")}</h4>
          <ul className="mt-3 space-y-2 text-zinc-500">
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.delivery")}</a>
            </li>
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.warranty")}</a>
            </li>
            <li>
              <a href="#" className="hover:text-blue-600">{t("footer.returns")}</a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-zinc-800">{t("footer.contact")}</h4>
          <ul className="mt-3 space-y-2 text-zinc-500">
            <li>+998 78 777 20 20</li>
            <li>{t("footer.address")}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-zinc-100 py-4 text-center text-xs text-zinc-400">
        {t("footer.rights")}
      </div>
    </footer>
  );
}
