import type { Language } from "@/lib/i18n";
import type { ProjectVisual as Visual } from "@/data/project-visuals";
import { RemoteImage } from "./remote-image";

const CATEGORIES: { color: string; tr: string; en: string }[] = [
  { color: "#5b7fb8", tr: "Kimlik ve seyahat", en: "Identity and travel" },
  { color: "#c98a5a", tr: "Fatura ve fiş", en: "Invoices" },
  { color: "#8f7bb5", tr: "Sözleşme", en: "Contracts" },
  { color: "#c2707a", tr: "Sağlık", en: "Health" },
  { color: "#6a9c80", tr: "Banka", en: "Banking" },
  { color: "#a08470", tr: "Ev ve araç", en: "Home and vehicle" },
  { color: "#7480b8", tr: "Eğitim", en: "Education" },
  { color: "#8b929e", tr: "Diğer", en: "Other" },
];

const LAYERS: { name: string; tr: string; en: string }[] = [
  { name: "SwiftUI", tr: "Mobil arayüz", en: "Mobile app" },
  { name: "Vapor", tr: "REST API", en: "REST API" },
  { name: "PostgreSQL", tr: "Veritabanı", en: "Database" },
];

export function ProjectVisual({ visual, image, lang }: { visual?: Visual; image?: string; lang: Language }) {
  if (visual?.kind === "phone") {
    return (
      <div className="phone-area" aria-hidden="true">
        <div className={`phone${visual.screenshot ? " phone-shot" : ""}`}>
          {visual.screenshot ? (
            <RemoteImage src={visual.screenshot} alt="" fill sizes="(min-width: 1680px) 420px, 300px" />
          ) : (
            <>
              <p className="phone-title">Docura</p>
              <div className="phone-grid">
                {CATEGORIES.map((category) => (
                  <div key={category.color} className="phone-tile">
                    <span style={{ background: category.color }} />
                    <span>{category[lang]}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (visual?.kind === "layers") {
    return (
      <div className="layers">
        {LAYERS.map((layer) => (
          <div key={layer.name}>
            <strong>{layer.name}</strong>
            <span>{layer[lang]}</span>
          </div>
        ))}
      </div>
    );
  }

  if (!image) return null;
  return (
    <div className="card-image" aria-hidden="true">
      <RemoteImage src={image} alt="" fill sizes="(min-width: 960px) 40vw, 90vw" />
    </div>
  );
}
