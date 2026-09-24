"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

// No servidor não existe matchMedia. "Não reduzir" é o padrão seguro: se o
// visitante preferir menos movimento, o valor real chega logo após a
// hidratação e a animação nem chega a rodar.
function getServerSnapshot() {
  return false;
}

// Retorna true quando o sistema pede menos movimento.
//
// useSyncExternalStore em vez de useState + useEffect: matchMedia é um
// sistema externo, e esta é a forma que o React recomenda para assinar um
// — sem setState no corpo do efeito, que encadeia renderizações.
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
