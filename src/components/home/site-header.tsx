import { translations, type Language } from "@/lib/i18n";
import { LanguageSwitch } from "./language-switch";
import { ThemeSwitch } from "./theme-switch";

export function SiteHeader({ lang, isAvailable }: { lang: Language; isAvailable: boolean }) {
  const t = translations[lang];
  return (
    <header className="wrap site-header">
      <p>{isAvailable && t.hero.status}</p>
      <div className="switches">
        <ThemeSwitch t={t.theme} />
        <LanguageSwitch lang={lang} />
      </div>
    </header>
  );
}
