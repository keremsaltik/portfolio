import type { Portfolio } from "@/lib/portfolio-service";
import type { Translations } from "@/lib/i18n";

export function Hero({ profile, t }: { profile: Portfolio["profile"]; t: Translations }) {
  return (
    <section className="wrap hero">
      <h1 className="rise">{profile.name}</h1>
      <div className="hero-row">
        <div className="hero-text rise delay-1">
          <p className="hero-role">{profile.title}</p>
          <p className="hero-about">{profile.about}</p>
        </div>
        <div className="actions hero-actions rise delay-2">
          <a className="btn btn-main" href="#iletisim">
            {t.hero.contact}
          </a>
          {profile.resume && (
            <a className="btn btn-tint" href={profile.resume}>
              {t.hero.resume}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
