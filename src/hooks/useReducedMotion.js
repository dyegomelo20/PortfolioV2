"use client";

import { useEffect, useState } from "react";

// Retorna true quando o sistema pede menos movimento.
// Começa em false para o servidor e o cliente renderizarem igual na hidratação.
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);

    const onChange = (event) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
