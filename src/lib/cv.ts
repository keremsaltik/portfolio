import type { Language } from "@/lib/i18n";

export const CV_MAX_BYTES = 5 * 1024 * 1024;

export const CV_FILE_NAMES: Record<Language, string> = {
  tr: "Kerem-Saltik-CV-TR.pdf",
  en: "Kerem-Saltik-CV-EN.pdf",
};

/** Her yükleme yeni bir adres alır, böylece önbellekteki eski dosya gösterilmez */
export function newCvPath(lang: Language): string {
  return `cv/${Date.now()}-${Math.random().toString(36).substring(7)}/${CV_FILE_NAMES[lang]}`;
}

/** Dosya uygunsa null, değilse yöneticiye gösterilecek hata metni */
export async function checkCvFile(file: File): Promise<string | null> {
  // Uzantı ve tür kolayca değiştirilebildiği için dosyanın başındaki PDF imzasına da bakılır
  const isPdf = file.type === "application/pdf" && (await file.slice(0, 5).text()) === "%PDF-";
  if (!isPdf) return "Yalnızca PDF dosyası yükleyebilirsiniz.";
  if (file.size > CV_MAX_BYTES) return "Dosya 5 MB'tan büyük olamaz.";
  return null;
}

/**
 * Panelden yüklenen dosyalar dile uygun adla iner. Bağlantı başka alan adında olduğu için
 * <a download> işe yaramaz, adı Supabase'in download parametresi belirler.
 * Elle yazılan diğer bağlantılar değiştirilmez.
 */
export function cvDownloadUrl(url: string | null | undefined, lang: Language): string | null {
  if (!url) return null;
  if (!/^https?:\/\/[^/]+\/storage\/v1\/object\/public\//.test(url)) return url;
  const result = new URL(url);
  result.searchParams.set("download", CV_FILE_NAMES[lang]);
  return result.toString();
}
