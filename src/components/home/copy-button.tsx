"use client";

import { useEffect, useState } from "react";
import type { Translations } from "@/lib/i18n";

export function CopyButton({ text, t }: { text: string; t: Translations["contact"] }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Pano kapalıysa adres zaten sayfada yazılı duruyor
    }
  };

  return (
    <button type="button" className="btn btn-outline copy" onClick={copy}>
      <span aria-live="polite">{copied ? t.copied : t.copy}</span>
    </button>
  );
}
