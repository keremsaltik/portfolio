import type { PortfolioRows } from "@/lib/portfolio-service";

// Veritabanına ulaşılamazsa gösterilen yedek içerik. Alan adları paneldekiyle aynıdır.
// Normalde site hep paneldeki içeriği gösterir; burayı değiştirmek siteyi değiştirmez.
export const FALLBACK_ROWS: PortfolioRows = {
  profile: {
    name: "Kerem Saltık",
    title_tr: "iOS & Full-Stack Yazılım Mühendisi",
    title_en: "iOS & Full-Stack Software Engineer",
    about_tr:
      "Swift ve SwiftUI ile native iOS uygulamaları geliştiriyorum. Web ve backend tarafında da çalışıyorum.",
    about_en:
      "I build native iOS apps with Swift and SwiftUI. I also work on web and backend development.",
    email: "keremsaltikbusiness@gmail.com",
    github_url: "https://github.com/keremsaltik",
    linkedin_url: "https://www.linkedin.com/in/kerem-saltik",
    cv_url_tr:
      "https://docs.google.com/document/d/1Xkwtf9u6Pf1QlEhjL_31mGEyKJVZh6UQpwkSBgew3WA/export?format=pdf",
    cv_url_en:
      "https://docs.google.com/document/d/1U5ovoa2rXeaik1jRAgScZOLbpR6pAFrNiKnQjyxUQFc/export?format=pdf",
    is_available: true,
  },
  projects: [
    {
      id: "docura",
      title: "Docura",
      subtitle_tr: "Belgeni tara. Yerini kendi bulsun.",
      subtitle_en: "Scan a document. It files itself.",
      description_tr:
        "Belgeleri cihazda tanıyıp sınıflandırır, AES‑256 ile cihazda şifreler, 100'den fazla dilde arar.",
      description_en:
        "Recognizes and sorts documents on device, encrypts them with AES‑256 and searches in 100+ languages.",
      architecture_tr:
        "VisionKit ile cihazda tarama, Core ML ile sınıflandırma ve anlamsal arama. Veriler SwiftData ile saklanır.",
      architecture_en:
        "On-device scanning with VisionKit, Core ML classification and semantic search. Data is stored with SwiftData.",
      security_tr:
        "CryptoKit ile cihazda şifreleme, iCloud Keychain ile anahtar senkronu, Face ID ve Touch ID kilidi.",
      security_en:
        "On-device encryption with CryptoKit, key sync through iCloud Keychain, Face ID and Touch ID lock.",
      technologies: ["SwiftUI", "SwiftData", "Core ML", "CryptoKit", "VisionKit", "StoreKit 2", "CloudKit"],
      link: "https://apps.apple.com/tr/app/docura-smart-archive/id6765619893",
      is_live_app_store: true,
    },
    {
      id: "todyapp",
      title: "TodyApp",
      subtitle_tr: "Telefondan sunucuya, tamamı Swift.",
      subtitle_en: "Swift all the way, from phone to server.",
      description_tr: "Mobil arayüz ve REST API aynı dille yazıldı.",
      description_en: "The mobile app and the REST API share one language.",
      architecture_tr: "Vapor ile REST API, Fluent ORM ve PostgreSQL ile ilişkisel veri yönetimi.",
      architecture_en: "REST API with Vapor, relational data with Fluent ORM and PostgreSQL.",
      security_tr: "Parolalar Bcrypt ile hash'lenerek saklanır, oturumlar JWT ile doğrulanır.",
      security_en: "Passwords are hashed with Bcrypt, and sessions are authenticated with JWT.",
      technologies: ["Vapor", "SwiftUI", "PostgreSQL", "Fluent ORM", "JWT"],
      link: "https://github.com/keremsaltik",
      is_live_app_store: false,
    },
  ],
  experience: [
    {
      id: "iqvizyon",
      type: "work",
      title: "IQVizyon Dijital Dönüşüm A.Ş.",
      subtitle_tr: "Yazılım Geliştirme Stajyeri",
      subtitle_en: "Software Developer Intern",
      period: "Temmuz 2025 - Ağustos 2025",
    },
    {
      id: "ainos",
      type: "work",
      title: "Ainos Bilgi Teknolojileri ve Danışmanlık A.Ş.",
      subtitle_tr: "Yazılım Geliştirme Stajyeri",
      subtitle_en: "Software Developer Intern",
      period: "Temmuz 2024 - Ağustos 2024",
    },
    {
      id: "beykent",
      type: "education",
      title: "İstanbul Beykent Üniversitesi",
      subtitle_tr: "Yazılım Mühendisliği",
      subtitle_en: "Software Engineering",
      period: "2022 - 2025",
      description_tr: "Not Ortalaması: 3.26 / 4.00",
      description_en: "GPA: 3.26 / 4.00",
    },
    {
      id: "halic",
      type: "education",
      title: "İstanbul Haliç Üniversitesi",
      subtitle_tr: "Bilgisayar Programcılığı",
      subtitle_en: "Computer Programming",
      period: "2020 - 2022",
      description_tr: "Not Ortalaması: 3.41 / 4.00",
      description_en: "GPA: 3.41 / 4.00",
    },
  ],
  publications: [
    {
      id: "encryption",
      title: "Encryption from Past to Future",
      journal: "International Journal of Applied Physics",
      year: "2025 (Volume 10)",
      description_tr:
        "Şifreleme yöntemlerinin tarihsel gelişimi, simetrik ve asimetrik şifreleme teknikleri ile kuantum kriptografisinin geleceğini analiz eden araştırma.",
      description_en:
        "A study of the history of encryption methods, symmetric and asymmetric techniques, and the future of quantum cryptography.",
    },
    {
      id: "smell-therapy",
      title: "Smell Therapy with Augmented Reality",
      journal: "WSEAS Transactions on Computers",
      year: "2025 (Volume 24)",
      description_tr:
        "Artırılmış gerçeklik ve dijital koku teknolojilerini birleştiren, TSSB ve anksiyete için kişiselleştirilmiş, çok duyulu dijital terapi modeli.",
      description_en:
        "A personalized, multi-sensory digital therapy model for PTSD and anxiety that combines augmented reality with digital scent technology.",
    },
  ],
  skills: [
    { id: "ios", category_tr: "iOS", category_en: "iOS", items: ["Swift", "SwiftUI", "UIKit", "SwiftData", "Core ML"] },
    {
      id: "web",
      category_tr: "Web ve backend",
      category_en: "Web and backend",
      items: ["Next.js", "TypeScript", "Vapor", "PostgreSQL"],
    },
  ],
};
