"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/i18n/client";

const OPTIONS = [
  { value: "new", key: "sort.new" },
  { value: "price", key: "sort.priceAsc" },
  { value: "-price", key: "sort.priceDesc" },
  { value: "name", key: "sort.name" },
];

export default function SortSelect({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useT();

  const onChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const sp = new URLSearchParams(params.toString());
    sp.set("ordering", event.target.value);
    sp.delete("page");
    router.push(`${pathname}?${sp.toString()}`);
  };

  return (
    <select
      value={current}
      onChange={onChange}
      className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {t(o.key)}
        </option>
      ))}
    </select>
  );
}
