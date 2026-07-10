"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./config";
import { translate } from "./messages";

const LocaleContext = createContext<Locale>("uz");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useT(): (key: string) => string {
  const locale = useContext(LocaleContext);
  return (key: string) => translate(locale, key);
}
