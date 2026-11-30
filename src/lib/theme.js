// Tema do site: "default" (roxo) ou "hacker" (verde), ligado pelo terminal.
// Fica no localStorage e vira data-theme no <html>; as cores mudam via CSS
// (globals.scss).

export const THEME_STORAGE_KEY = "portfolio-theme";
export const THEMES = ["default", "hacker"];

// Roda no <head>, antes da primeira pintura, para o tema salvo não piscar.
export const THEME_INLINE_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="hacker")document.documentElement.setAttribute("data-theme","hacker")}catch(e){}})()`;

const listeners = new Set();

export function readTheme() {
  return document.documentElement.dataset.theme === "hacker" ? "hacker" : "default";
}

export function writeTheme(theme) {
  const root = document.documentElement;

  if (theme === "hacker") root.setAttribute("data-theme", "hacker");
  else root.removeAttribute("data-theme");

  try {
    if (theme === "hacker") localStorage.setItem(THEME_STORAGE_KEY, theme);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Armazenamento bloqueado: o tema só não persiste.
  }

  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
