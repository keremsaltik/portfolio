import type { Portfolio } from "@/lib/portfolio-service";
import type { Translations } from "@/lib/i18n";
import { CopyButton } from "./copy-button";
import { Signature } from "./signature";

export function Contact({ profile, t }: { profile: Portfolio["profile"]; t: Translations["contact"] }) {
  return (
    <footer className="wrap-cards contact">
      <div id="iletisim" className="contact-card reveal">
        <h2>{profile.isAvailable ? t.available : t.unavailable}</h2>
        <Signature />
        <p className="contact-email">{profile.email}</p>
        <div className="contact-row">
          <div className="actions">
            <a className="btn btn-main" href={`mailto:${profile.email}`}>
              {t.sendEmail}
            </a>
            <CopyButton text={profile.email} t={t} />
          </div>
          <div className="contact-links">
            {profile.github && <a href={profile.github}>GitHub</a>}
            {profile.linkedin && <a href={profile.linkedin}>LinkedIn</a>}
          </div>
        </div>
      </div>
    </footer>
  );
}
