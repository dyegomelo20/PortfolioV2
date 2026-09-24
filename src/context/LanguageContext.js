"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "@/i18n/translations";

const STORAGE_KEY = "portfolio-lang";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("pt");

  // Restaura o idioma salvo (só no cliente, evitando mismatch de hidratação).
  useEffect(() => {
    const saved =
      typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY);
    if (saved === "pt" || saved === "en") {
      setLang(saved);
    }
  }, []);

  // Persiste e atualiza o atributo lang do <html>.
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    }
  }, [lang]);

  const toggle = () => setLang((prev) => (prev === "pt" ? "en" : "pt"));

  const value = {
    lang,
    setLang,
    toggle,
    t: translations[lang],
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage deve ser usado dentro de <LanguageProvider>");
  }
  return ctx;
}
