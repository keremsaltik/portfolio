import { headers } from "next/headers";
import type { Language } from "@/lib/i18n";
import { LANG_HEADER, toLanguage } from "@/lib/language";

/** Ana sayfada proxy.ts'in seçtiği dil; proxy'nin çalışmadığı sayfalar (/admin) Türkçe */
export async function getRequestLanguage(): Promise<Language> {
  return toLanguage((await headers()).get(LANG_HEADER)) ?? "tr";
}
