// Arayüz metinleri. Panelden gelen içerik burada çevrilmez ve değiştirilmez.

export type Language = "tr" | "en";

// Yıl aralığı satır sonunda bölünmesin. Bölünmez boşluk yetmez: tireden sonra satır
// kırılabildiği için araya görünmeyen kelime birleştirici (U+2060) konur.
const RANGE_DASH = "\u00a0-\u2060\u00a0";

const tr = {
  code: "TR",
  skip: "İçeriğe geç",
  theme: { toDark: "Koyu tema", toLight: "Açık tema" },
  hero: {
    status: "Yeni projelere ve fırsatlara açığım.",
    contact: "İletişime geç",
    resume: "Özgeçmişi indir",
  },
  projects: {
    label: "Projeler",
    liveOnAppStore: "App Store'da yayında",
    showDetails: "Detayları gör",
    hideDetails: "Detayları kapat",
    visitSite: "Siteyi ziyaret et",
    screenshots: "Ekran görüntüleri",
    screenshot: "ekran görüntüsü",
    previous: "Önceki görsel",
    next: "Sonraki görsel",
    architecture: "Sistem mimarisi",
    security: "Veri güvenliği",
    technologies: "Teknolojiler",
  },
  experience: "Deneyim",
  education: "Eğitim",
  gpa: "ortalama",
  // Sertifikalar için panelde iki dilli alan yok
  certificates: [{ title: "Veri Analizi Okulu", detail: `Yapay Zeka Modülü, 2025${RANGE_DASH}2026` }],
  publications: {
    title: "Yayınlar",
    showAbstract: "Özeti oku",
    hideAbstract: "Özeti kapat",
    readPaper: "Makaleyi oku",
  },
  skills: "Yetenekler",
  contact: {
    available: "Birlikte çalışalım.",
    unavailable: "Bağlantıda kalalım.",
    sendEmail: "E-posta gönder",
    copy: "Adresi kopyala",
    copied: "Kopyalandı",
  },
};

export type Translations = typeof tr;

const en: Translations = {
  code: "EN",
  skip: "Skip to content",
  theme: { toDark: "Dark theme", toLight: "Light theme" },
  hero: {
    status: "Open to new roles and projects.",
    contact: "Get in touch",
    resume: "Download resume",
  },
  projects: {
    label: "Projects",
    liveOnAppStore: "Live on the App Store",
    showDetails: "See details",
    hideDetails: "Hide details",
    visitSite: "Visit website",
    screenshots: "Screenshots",
    screenshot: "screenshot",
    previous: "Previous image",
    next: "Next image",
    architecture: "System architecture",
    security: "Data security",
    technologies: "Tech stack",
  },
  experience: "Experience",
  education: "Education",
  gpa: "GPA",
  certificates: [{ title: "Data Analysis School", detail: `Artificial Intelligence Module, 2025${RANGE_DASH}2026` }],
  publications: {
    title: "Publications",
    showAbstract: "Read abstract",
    hideAbstract: "Hide abstract",
    readPaper: "Read paper",
  },
  skills: "Skills",
  contact: {
    available: "Let's work together.",
    unavailable: "Let's stay in touch.",
    sendEmail: "Send email",
    copy: "Copy address",
    copied: "Copied",
  },
};

export const translations: Record<Language, Translations> = { tr, en };

/** İstenen dildeki alanı verir; boşsa diğer dildeki metni kullanır. */
export function pickText(
  trText: string | null | undefined,
  enText: string | null | undefined,
  lang: Language,
): string {
  return (lang === "tr" ? trText || enText : enText || trText) ?? "";
}

const DATE_WORDS: [tr: string, en: string][] = [
  ["Ocak", "January"],
  ["Şubat", "February"],
  ["Mart", "March"],
  ["Nisan", "April"],
  ["Mayıs", "May"],
  ["Haziran", "June"],
  ["Temmuz", "July"],
  ["Ağustos", "August"],
  ["Eylül", "September"],
  ["Ekim", "October"],
  ["Kasım", "November"],
  ["Aralık", "December"],
  ["Cilt", "Volume"],
  ["Günümüz", "Present"],
  ["Devam Ediyor", "Present"],
];

/** "Temmuz 2025 - Ağustos 2025" -> "July - August 2025" (aynı yıl bir kez yazılır) */
export function localizeDate(text: string | null | undefined, lang: Language): string {
  let result = text ?? "";
  for (const [trWord, enWord] of DATE_WORDS) {
    const [from, to] = lang === "tr" ? [enWord, trWord] : [trWord, enWord];
    // \b Türkçe harfleri tanımadığı için kelime sınırı harf kontrolüyle yapılıyor
    result = result.replace(new RegExp(`(?<!\\p{L})${from}(?!\\p{L})`, "gu"), to);
  }
  return result
    .replace(/\s*[–—]\s*/g, " - ")
    .replace(/^(\p{L}+) (\d{4}) - (\p{L}+) \2$/u, "$1 - $3 $2")
    .replace(/(\d{4})\s+-\s+(?=\S)/g, `$1${RANGE_DASH}`); // "2022 - 2025", "2025 - Günümüz"
}
