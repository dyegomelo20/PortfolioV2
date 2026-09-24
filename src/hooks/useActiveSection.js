"use client";

import { useEffect, useState } from "react";

// Devolve o id da seção que está sendo lida no momento.
//
// A faixa de detecção é uma tira fina logo abaixo do header fixo, então a
// navbar troca quando a seção nova encosta no topo — não quando ela apenas
// aparece na tela. "ids" precisa ser uma referência estável.
export function useActiveSection(ids, headerHeight = 64) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!sections.length) return;

    const visible = new Set();

    const atBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    const resolve = () => {
      // No fim da página a última seção nunca alcança a tira — o padding da
      // seção anterior ainda a ocupa. Chegou ao fim, é a última.
      if (atBottom()) {
        setActive(ids[ids.length - 1]);
        return;
      }

      // Com duas seções na tira, vale a de baixo: é a que está chegando
      // ao topo e tomando a tela.
      for (let i = ids.length - 1; i >= 0; i -= 1) {
        if (visible.has(ids[i])) {
          setActive(ids[i]);
          return;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }

        resolve();
      },
      { rootMargin: `-${headerHeight}px 0px -85% 0px` }
    );

    sections.forEach((section) => observer.observe(section));

    window.addEventListener("scroll", resolve, { passive: true });
    resolve();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", resolve);
    };
  }, [ids, headerHeight]);

  return active;
}
