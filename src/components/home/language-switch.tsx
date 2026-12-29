"use client";

import { useRouter } from "next/navigation";
import { useTransition, type MouseEvent } from "react";
import { translations, type Language } from "@/lib/i18n";
import { LANG_COOKIE, LANG_PARAM } from "@/lib/language";

const NAMES: Record<Language, string> = { tr: "Türkçe", en: "English" };
const ONE_YEAR = 60 * 60 * 24 * 365;

// Gerçek bir link: arama motorları diğer dile buradan ulaşır, JavaScript olmadan da çalışır.
export function LanguageSwitch({ lang }: { lang: Language }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const next: Language = lang === "tr" ? "en" : "tr";

  const choose = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    // Adresteki ?lang seçimin önüne geçmesin
    window.history.replaceState(null, "", "/");
    startTransition(() => router.refresh());
  };

  return (
    <a className="switch" href={`/?${LANG_PARAM}=${next}`} hrefLang={next} lang={next} aria-busy={isPending} onClick={choose}>
      <span className="wide-text">{NAMES[next]}</span>
      <span className="short-text" aria-hidden="true">
        {translations[next].code}
      </span>
    </a>
  );
}
