import { NextResponse, type NextRequest } from "next/server";
import { deviceLanguage, LANG_COOKIE, LANG_HEADER, LANG_PARAM, toLanguage } from "@/lib/language";

// Dil sırası: ?lang, kullanıcının seçimi (çerez), cihaz dili.
// Layout searchParams okuyamadığı için sonuç istek başlığıyla taşınır.
export function proxy(request: NextRequest) {
  const lang =
    toLanguage(request.nextUrl.searchParams.get(LANG_PARAM)) ??
    toLanguage(request.cookies.get(LANG_COOKIE)?.value) ??
    deviceLanguage(request.headers.get("accept-language"));

  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/" };
