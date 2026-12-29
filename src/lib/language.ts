"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Language } from "@/lib/i18n";

const STORAGE_KEY = "portfolio_lang";
const DEFAULT_LANGUAGE: Language = "tr"; // Sunucunun bastığı dil (layout'taki <html lang>)

let current: Language | null = null;
const listeners = new Set<() => void>();

// Önce kullanıcının seçimi, yoksa tarayıcı dili: Türkçe ise 'tr', diğerleri 'en'
function detectLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "tr" || saved === "en") return saved;
  } catch {
    // localStorage kapalı olabilir
  }
  return navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en";
}

function getSnapshot(): Language {
  current ??= detectLanguage();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setLanguage(next: Language) {
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Kaydedilemese de dil bu oturumda değişir
  }
  listeners.forEach((listener) => listener());
}

/**
 * Hydration sırasında React sunucudaki değeri (tr) kullanır, gerçek dile hemen ardından geçer.
 * Böylece sunucu ve tarayıcı çıktısı ilk render'da hep aynıdır.
 */
export function useLanguage() {
  const lang = useSyncExternalStore<Language>(subscribe, getSnapshot, () => DEFAULT_LANGUAGE);

  // Ekran okuyucular, tarayıcı çevirisi ve CSS uppercase (i/İ) bu değere bakar
  useEffect(() => {
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = DEFAULT_LANGUAGE; // /admin Türkçe
    };
  }, [lang]);

  return { lang, toggleLanguage: () => setLanguage(lang === "tr" ? "en" : "tr") };
}
