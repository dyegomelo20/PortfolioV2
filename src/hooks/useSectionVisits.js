"use client";

import { useEffect } from "react";
import { visitSection } from "@/lib/achievements";

// Degraus de 10% para a seção ser notada mesmo sendo bem mais alta que a tela.
const THRESHOLDS = Array.from({ length: 11 }, (_, i) => i / 10);

// Conta uma seção como visitada (conquista "Explorador") quando metade dela,
// ou meia tela no caso das seções altas, aparece de uma vez. A faixa fina do
// useActiveSection não serve aqui: uma rolagem rápida passa por cima dela.
// "ids" precisa ser uma referência estável.
export function useSectionVisits(ids, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const needed =
            Math.min(entry.boundingClientRect.height, window.innerHeight) * 0.5;
          if (entry.intersectionRect.height >= needed) {
            visitSection(entry.target.id);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: THRESHOLDS }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids, enabled]);
}
