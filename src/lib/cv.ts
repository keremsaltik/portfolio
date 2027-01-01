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
 * Eskiden kaydedilmiş diğer bağlantılar (Google Docs) değiştirilmez.
 */
function cvDownloadUrl(url: string, lang: Language): string {
  if (!/^https?:\/\/[^/]+\/storage\/v1\/object\/public\//.test(url)) return url;
  const result = new URL(url);
  result.searchParams.set("download", CV_FILE_NAMES[lang]);
  return result.toString();
}

type CvFields = Partial<Record<"cv_url" | "cv_url_tr" | "cv_url_en", string | null>>;

/** Sayfa dilindeki CV, yoksa diğer dildeki; ikisi de yoksa null. Dosya adı CV'nin kendi dilini gösterir. */
export function pickCv(profile: CvFields, lang: Language): string | null {
  // cv_url, dile göre ayrılmadan önceki alan; Türkçe CV'yi tutar
  const urls = { tr: profile.cv_url_tr || profile.cv_url, en: profile.cv_url_en };
  const order: Language[] = lang === "tr" ? ["tr", "en"] : ["en", "tr"];
  for (const cvLang of order) {
    const url = urls[cvLang];
    if (url) return cvDownloadUrl(url, cvLang);
  }
  return null;
}
