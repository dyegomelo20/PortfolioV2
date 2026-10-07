"use client";

import { useEffect } from "react";

// O metadata do Next é gerado no servidor, só em português; este hook troca o
// <title> no cliente para acompanhar o idioma escolhido.
//
// O Next pode escrever o <title> do metadata depois deste efeito (metadata em
// streaming no dev e nas navegações no cliente), então o <head> fica sob
// observação e o título é reaplicado se for sobrescrito.
export function useDocumentTitle(title) {
  useEffect(() => {
    const apply = () => {
      if (document.title !== title) document.title = title;
    };

    apply();

    const observer = new MutationObserver(apply);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [title]);
}
