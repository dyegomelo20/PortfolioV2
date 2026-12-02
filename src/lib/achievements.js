// Conquistas por explorar o site. O progresso fica no localStorage; este
// pequeno store avisa os componentes quando ele muda (nesta aba ou em outra)
// e, à parte, avisa quem quer saber que uma conquista acabou de sair (toast e
// terminal).

import { navLinks, projects } from "@/data/portfolio";

const STORAGE_KEY = "portfolio-achievements";

// Ordem em que aparecem na lista. Bloqueadas, todas mostram só "???" e uma
// charada. "meta": sai sozinha quando todas as outras saem.
export const ACHIEVEMENTS = [
  { id: "terminal" },
  { id: "hacker" },
  { id: "secret" },
  { id: "coffee" },
  { id: "sudo" },
  { id: "rm" },
  { id: "explorer" },
  { id: "project" },
  { id: "allProjects" },
  { id: "filter" },
  { id: "completionist", meta: true },
];

const IDS = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));
const SECTION_IDS = navLinks.map((link) => link.href.replace("#", ""));
const PROJECT_SLUGS = projects.map((project) => project.slug);

// "hints": charadas liberadas no painel (comando "dicas", achado no dicas.txt).
const EMPTY = Object.freeze({ unlocked: {}, sections: [], projects: [], hints: false });

const changeListeners = new Set();
const unlockListeners = new Set();

// O useSyncExternalStore exige o mesmo objeto enquanto nada muda: só
// reinterpreta o JSON quando o texto salvo é outro.
let cachedRaw = null;
let cachedState = EMPTY;
// Com o armazenamento bloqueado o progresso vale só enquanto a aba vive.
let memoryOnly = false;

function parse(raw) {
  try {
    const data = JSON.parse(raw);
    return {
      unlocked: data?.unlocked && typeof data.unlocked === "object" ? data.unlocked : {},
      sections: Array.isArray(data?.sections) ? data.sections : [],
      projects: Array.isArray(data?.projects) ? data.projects : [],
      hints: data?.hints === true,
    };
  } catch {
    return EMPTY;
  }
}

export function readAchievements() {
  if (memoryOnly) return cachedState;

  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    memoryOnly = true;
    return cachedState;
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = raw ? parse(raw) : EMPTY;
  }
  return cachedState;
}

// No servidor (e na hidratação) ninguém desbloqueou nada ainda.
export const getServerAchievements = () => EMPTY;

function save(state) {
  const raw = JSON.stringify(state);
  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    memoryOnly = true;
  }
  cachedRaw = raw;
  cachedState = state;
  changeListeners.forEach((listener) => listener());
}

export function subscribeAchievements(listener) {
  changeListeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    changeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// Avisa a cada conquista nova, com o id dela. Devolve a função que cancela.
export function onUnlock(listener) {
  unlockListeners.add(listener);
  return () => unlockListeners.delete(listener);
}

export function countUnlocked(state) {
  return ACHIEVEMENTS.filter((achievement) => state.unlocked[achievement.id]).length;
}

export function unlock(id) {
  const state = readAchievements();
  if (!IDS.has(id) || state.unlocked[id]) return;

  save({ ...state, unlocked: { ...state.unlocked, [id]: Date.now() } });
  unlockListeners.forEach((listener) => listener(id));

  const unlocked = readAchievements().unlocked;
  const allOthers = ACHIEVEMENTS.filter((achievement) => !achievement.meta).every(
    (achievement) => unlocked[achievement.id]
  );
  if (allOthers) unlock("completionist");
}

// Guarda um item numa das listas de progresso e diz se a lista ficou completa.
function track(listKey, item, all) {
  if (!all.includes(item)) return false;

  const state = readAchievements();
  const list = state[listKey];
  if (!list.includes(item)) save({ ...state, [listKey]: [...list, item] });

  const saved = readAchievements()[listKey];
  return all.every((entry) => saved.includes(entry));
}

// Seção da home que passou pela tira do header (useActiveSection).
export function visitSection(id) {
  if (track("sections", id, SECTION_IDS)) unlock("explorer");
}

// Página de projeto aberta.
export function visitProject(slug) {
  if (!PROJECT_SLUGS.includes(slug)) return;
  unlock("project");
  if (track("projects", slug, PROJECT_SLUGS)) unlock("allProjects");
}

// Libera as charadas no painel. Devolve false se já estavam liberadas.
export function unlockHints() {
  const state = readAchievements();
  if (state.hints) return false;
  save({ ...state, hints: true });
  return true;
}

// Esconde as charadas de novo ("dicas off"). Devolve false se já estavam
// escondidas.
export function lockHints() {
  const state = readAchievements();
  if (!state.hints) return false;
  save({ ...state, hints: false });
  return true;
}

// Charada que aparece para uma conquista bloqueada: a do terminal sempre (é
// a porta de entrada), as outras só depois do comando "dicas".
export function hintVisible(state, id) {
  return state.hints || id === "terminal";
}

export function resetAchievements() {
  save({ unlocked: {}, sections: [], projects: [], hints: false });
}
