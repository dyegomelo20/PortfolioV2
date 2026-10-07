// Regras do formulário de contato, usadas no navegador e no servidor.

export const MIN_MESSAGE = 10;
export const MAX_NAME = 100;
export const MAX_MESSAGE = 5000;
export const SUBJECTS = ["freelance", "job", "partnership", "other"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devolve os campos inválidos ({ name: true, ... }); vazio quando está tudo ok.
// Os textos de erro ficam nas traduções, por isso aqui só as chaves.
export function validateContact({ name, email, subject, message }) {
  const found = {};
  const n = String(name ?? "").trim();
  const e = String(email ?? "").trim();
  const m = String(message ?? "").trim();

  if (n.length < 2 || n.length > MAX_NAME) found.name = true;
  if (!EMAIL_PATTERN.test(e)) found.email = true;
  if (m.length < MIN_MESSAGE || m.length > MAX_MESSAGE) found.message = true;
  if (!SUBJECTS.includes(subject)) found.subject = true;

  return found;
}
