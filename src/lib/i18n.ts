// Sitedeki TÜM çeviriler bu dosyadadır:
//  1) translations  -> arayüz metinleri, etiketler, rozetler, aria-label'lar
//  2) contentText   -> veritabanından gelen ve iki dilde ayrı alanı olmayan (ya da düzeltilen) içerikler
// Teknoloji, şirket, okul ve makale adları çevrilmez.

export type Language = "tr" | "en";

const tr = {
  hero: {
    status: "Yeni Projelere & Fırsatlara Açık",
    projects: "Projeleri İncele",
    resume: "Özgeçmiş İndir (PDF)",
    contact: "İletişime Geç",
  },
  projects: {
    badge: "Seçilmiş İşler & Mimariler",
    title: "Öne Çıkan Projeler",
    description: "Detayları, mimari kararları ve ekranları incelemek için kartların üzerine tıklayın.",
    liveOnAppStore: "App Store'da Canlı",
    production: "Yayında / Git",
    live: "Yayında",
    details: "Detaylar",
    screenshot: "Ekran",
    previousImage: "Önceki Görsel",
    nextImage: "Sonraki Görsel",
    preview: "Önizleme",
    appPlaceholder: "iOS Arayüzü & Ekran Görüntüleri",
    webPlaceholder: "Web Paneli & Mimari Akış",
    sitePlaceholder: "Web Sitesi",
    decisions: "Teknik Mimari & Güvenlik Kararları",
    security: "Veri Güvenliği",
    architecture: "Sistem Mimarisi",
    technologies: "Kullanılan Teknolojiler",
    viewOnAppStore: "App Store'da İncele",
    viewProject: "Projeyi İncele / Git",
    visitSite: "Siteyi Ziyaret Et",
  },
  experience: {
    badge: "Kariyer & Geçmiş",
    title: "Deneyim ve Eğitim",
    description:
      "Kurumsal ERP süreçlerinden tam yığın mobil sistemlere ve mühendislik eğitimime uzanan yolculuk.",
    work: "İş & Stajlar",
    education: "Eğitim & Sertifikalar",
    certificate: "Sertifika",
    certificates: [
      {
        title: "Veri Analizi Okulu: Yapay Zeka Modülü",
        issuer: "Marmara Üniversitesi koordinasyonunda",
        period: "Ekim 2025 - Haziran 2026",
      },
      {
        title: "Application Development with Swift",
        issuer: "Udemy",
        period: "Ağustos 2025",
      },
    ],
  },
  publications: {
    badge: "Ar-Ge & Literatür",
    title: "Yayınlar ve Araştırmalar",
    description: "Akademik özetleri ve metodolojik kapsamı incelemek için makalelerin üzerine tıklayın.",
    review: "İncele",
    abstract: "Geniş Özet",
    peerReviewed:
      "Bu araştırma, akademik hakem değerlendirmesinden geçmiş ve uluslararası bilimsel indekslerde listelenmiştir.",
    view: "Yayını Görüntüle / DOI",
  },
  skills: {
    badge: "Teknik Yetkinlikler",
    title: "Mühendislik Cephaneliği",
    description:
      "Fikirleri güvenli, ölçeklenebilir ve sağlam ürünlere dönüştürürken kullandığım modern teknolojiler.",
    languages: { title: "Diller", items: ["İngilizce (B1)"] },
  },
  footer: {
    available: {
      badge: "Yeni Fırsatlar & İletişim",
      title: "Birlikte çalışalım mı?",
      subtitle: "Hemen konuşalım.",
      description:
        "İster full-stack bir web çözümü, ister kurumsal bir sistem veya akademik bir çalışma olsun; her zaman bir e-posta uzağındayım.",
    },
    unavailable: {
      badge: "İletişim & Ağ",
      title: "Bağlantıda kalalım mı?",
      subtitle: "Bir merhaba deyin.",
      description:
        "Şu an aktif bir rolde çalışıyorum ancak yeni teknolojiler, fikir alışverişi veya sadece sohbet etmek için her zaman ulaşabilirsiniz.",
    },
    copy: "Kopyala",
    copied: "Kopyalandı!",
    sendEmail: "E-posta Gönder",
    rights: "Tüm hakları saklıdır.",
  },
  nav: {
    label: "Sayfa menüsü",
    home: "Giriş",
    projects: "Projeler",
    experience: "Deneyim",
    publications: "Yayınlar",
    skills: "Yetenekler",
    sendEmail: "E-posta Gönder",
    changeLanguage: "Dili Değiştir",
    changeTheme: "Temayı Değiştir",
  },
  common: {
    loading: "Yükleniyor",
    close: "Kapat",
  },
};

export type Translations = typeof tr;

const en: Translations = {
  hero: {
    status: "Open to New Roles & Projects",
    projects: "Explore Projects",
    resume: "Download Resume (PDF)",
    contact: "Get in Touch",
  },
  projects: {
    badge: "Featured Works & Architecture",
    title: "Featured Projects",
    description: "Click on any project to explore engineering architecture, security, and live previews.",
    liveOnAppStore: "Live on App Store",
    production: "Production / Git",
    live: "Live",
    details: "Details",
    screenshot: "Screenshot",
    previousImage: "Previous Image",
    nextImage: "Next Image",
    preview: "Preview",
    appPlaceholder: "iOS Native UI & Screenshots",
    webPlaceholder: "Web Dashboard & Architecture Flow",
    sitePlaceholder: "Website",
    decisions: "Architecture & Security Decisions",
    security: "Data Security",
    architecture: "System Architecture",
    technologies: "Tech Stack",
    viewOnAppStore: "View on App Store",
    viewProject: "View Project / Source",
    visitSite: "Visit Website",
  },
  experience: {
    badge: "Career & Background",
    title: "Experience & Education",
    description:
      "Professional engineering journey across enterprise ERP environments, full-stack systems, and academia.",
    work: "Experience & Internships",
    education: "Education & Certificates",
    certificate: "Certificate",
    certificates: [
      {
        title: "Data Analysis School: Artificial Intelligence Module",
        issuer: "Coordinated by Marmara University",
        period: "October 2025 - June 2026",
      },
      {
        title: "Application Development with Swift",
        issuer: "Udemy",
        period: "August 2025",
      },
    ],
  },
  publications: {
    badge: "R&D & Research",
    title: "Publications & Research",
    description: "Click on any paper to review abstract, scientific methodology, and citations.",
    review: "Review",
    abstract: "Extended Abstract",
    peerReviewed: "This paper is peer-reviewed and indexed in international scientific literature.",
    view: "View Paper / DOI",
  },
  skills: {
    badge: "Technical Arsenal",
    title: "Engineering Arsenal",
    description:
      "Core technologies applied across web architectures, systems engineering, cryptography, and databases.",
    languages: { title: "Languages", items: ["English (B1)"] },
  },
  footer: {
    available: {
      badge: "Opportunities & Inquiries",
      title: "Let's build together.",
      subtitle: "Get in touch.",
      description:
        "Available for engineering roles, technical architecture, and collaborative research initiatives.",
    },
    unavailable: {
      badge: "Stay in Touch",
      title: "Let's stay connected.",
      subtitle: "Say hello anytime.",
      description:
        "Currently working in an active role, but always open to discussing tech, ideas, or simply having a virtual coffee.",
    },
    copy: "Copy",
    copied: "Copied!",
    sendEmail: "Send Email",
    rights: "All rights reserved.",
  },
  nav: {
    label: "Page navigation",
    home: "Home",
    projects: "Projects",
    experience: "Experience",
    publications: "Research",
    skills: "Skills",
    sendEmail: "Send Email",
    changeLanguage: "Change Language",
    changeTheme: "Change Theme",
  },
  common: {
    loading: "Loading",
    close: "Close",
  },
};

export const translations: Record<Language, Translations> = { tr, en };

// Anahtar: veritabanındaki metnin birebir hali. Admin panelinden metin değiştirilirse
// eşleşme biter ve paneldeki yeni metin olduğu gibi gösterilir.
const contentText: Record<Language, Record<string, string>> = {
  tr: {
    // Unvan ve sekme başlığı
    "Software Engineer | Full-Stack & Systems": "Yazılım Mühendisi | Full-Stack & Sistemler",
    "Kerem Saltık | Software Engineer": "Kerem Saltık | Yazılım Mühendisi",
    "Kerem SALTIK | Software Engineer": "Kerem SALTIK | Yazılım Mühendisi",

    // Docura: belgeler cihazda AES-GCM (256 bit) ile şifrelenir; "uçtan uca" ifadesi doğru değildi
    "Cihaz içi VisionKit OCR ve özel Core ML modelleriyle çalışan, CryptoKit (AES-256) ve Keychain ile uçtan uca şifreli yerel belge yönetim uygulaması. Güvenli Share Extension entegrasyonu içerir.":
      "Cihaz içi VisionKit OCR ve özel Core ML modelleriyle çalışan, belgelerin CryptoKit (AES-256) ve Keychain ile cihaz üzerinde şifrelendiği yerel belge yönetim uygulaması. Güvenli Share Extension entegrasyonu içerir.",

    // TodyApp: Türkçe alanları boş olduğu için İngilizcesinden çevrildi
    "REST API powered by Swift Vapor with Fluent ORM and PostgreSQL relational management.":
      "Swift Vapor ile geliştirilen, Fluent ORM ve PostgreSQL ile ilişkisel veri yönetimi sağlayan REST API.",
    "High-security session management integrated with JWT and Bcrypt token encryption.":
      "Parolalar Bcrypt ile hash'lenerek saklanır, oturumlar JWT ile doğrulanır.",

    // Eğitim açıklamaları
    "Not Ortalaması: 3.26 / 4.00":
      "Not Ortalaması: 3.26 / 4.00. Yazılım mimarisi, yapay zeka, kriptografik güvenlik ve sistem mühendisliği alanlarına odaklanıldı.",
    "Not Ortalaması: 3.41 / 4.00":
      "Not Ortalaması: 3.41 / 4.00. Algoritma tasarımı, nesne yönelimli programlama ve ilişkisel veritabanı sistemlerinin temelleri tamamlandı.",

    // Etiketler
    "3.26 GPA": "3.26 Not Ortalaması",
    "3.41 GPA": "3.41 Not Ortalaması",
  },
  en: {
    // Etiketler
    "Kurumsal Süreçler": "Enterprise Processes",
    "Lisans Derecesi": "Bachelor's Degree",
    "Ön Lisans": "Associate Degree",
    "Kriptografi (AES-256)": "Cryptography (AES-256)",
  },
};

export function localizeText<T extends string | null | undefined>(text: T, lang: Language): T | string {
  if (!text) return text;
  return contentText[lang][text.trim()] ?? text;
}

/** İstenen dildeki alanı verir; boşsa diğer dildeki metni (varsa çevirisiyle) kullanır. */
export function pickText(
  trText: string | null | undefined,
  enText: string | null | undefined,
  lang: Language,
): string {
  const text = lang === "tr" ? trText || enText : enText || trText;
  return localizeText(text, lang) ?? "";
}

const MONTHS: [tr: string, en: string][] = [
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
];

const DATE_WORDS: [tr: string, en: string][] = [
  ...MONTHS,
  ["Cilt", "Volume"],
  ["Günümüz", "Present"],
  ["Devam Ediyor", "Present"],
];

/** "Temmuz 2025 - Ağustos 2025" <-> "July 2025 - August 2025", "2025 (Volume 10)" <-> "2025 (Cilt 10)" */
export function localizeDate(text: string | null | undefined, lang: Language): string {
  let result = text ?? "";
  for (const [trWord, enWord] of DATE_WORDS) {
    const [from, to] = lang === "tr" ? [enWord, trWord] : [trWord, enWord];
    // \b Türkçe harfleri tanımadığı için kelime sınırı harf kontrolüyle yapılıyor
    result = result.replace(new RegExp(`(?<!\\p{L})${from}(?!\\p{L})`, "gu"), to);
  }
  return result;
}
