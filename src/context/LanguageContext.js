"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { translations } from "@/i18n/translations";

const STORAGE_KEY = "portfolio-lang";
const DEFAULT_LANG = "pt";
const LanguageContext = createContext(null);

// O idioma vive no localStorage; este pequeno store avisa os componentes
// quando ele muda, seja nesta aba (setLang) ou em outra (evento "storage").
const listeners = new Set();

function readLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "pt" || saved === "en" ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function writeLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Armazenamento bloqueado: o idioma só não persiste.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// No servidor (e na hidratação) usa o padrão, evitando mismatch.
const getServerLang = () => DEFAULT_LANG;

export function LanguageProvider({ children }) {
  const lang = useSyncExternalStore(subscribe, readLang, getServerLang);

  // Atualiza o atributo lang do <html>.
  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
  }, [lang]);

  const setLang = (next) => writeLang(next);
  const toggle = () => writeLang(lang === "pt" ? "en" : "pt");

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
