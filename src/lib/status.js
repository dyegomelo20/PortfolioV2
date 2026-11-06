// Variante de cor do badge para cada chave de status de projeto.
// Usado na home e na página do projeto, para as cores baterem nos dois lugares.
const VARIANTS = {
  done: "done",
  live: "live",
  refactor: "wip",
  wip: "wip",
  plan: "default",
};

export function statusVariant(status) {
  return VARIANTS[status] || "default";
}
