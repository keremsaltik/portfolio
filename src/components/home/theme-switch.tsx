"use client";

import { useTheme } from "next-themes";
import type { Translations } from "@/lib/i18n";
import { Icon } from "./icon";

const MOON = "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z";
const SUN =
  "M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10M12 1v2M12 21v2M1 12h2M21 12h2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4";

// Sunucu temayı bilmez: iki seçenek de basılır, hangisinin görüneceğini CSS belirler.
// Böylece ne hydration farkı ne de yanlış düğme parlaması olur.
export function ThemeSwitch({ t }: { t: Translations["theme"] }) {
  const { setTheme } = useTheme();
  const toggle = () => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");

  return (
    <button type="button" className="switch toggle" onClick={toggle}>
      <span className="when-light">
        <Icon path={MOON} />
        <span className="wide-text">{t.toDark}</span>
      </span>
      <span className="when-dark">
        <Icon path={SUN} />
        <span className="wide-text">{t.toLight}</span>
      </span>
    </button>
  );
}
