// Comandos do terminal simulado (Console.js). Cada comando recebe o contexto
// do terminal (ctx) e os argumentos digitados.
//
// Uma linha impressa pode ser:
//   - texto simples: "olá"
//   - texto com estilo: { kind: "ok" | "err" | "warn" | "muted" | "accent", text }
//   - partes com estilos diferentes: { parts: [{ text, kind?, href? }] }

import {
  education,
  profile,
  projects,
  skills,
  socials,
} from "@/data/portfolio";
import { translations } from "@/i18n/translations";
import { readTheme, writeTheme } from "@/lib/theme";
import {
  ACHIEVEMENTS,
  countUnlocked,
  hintVisible,
  lockHints,
  readAchievements,
  unlockHints,
  resetAchievements,
  unlock,
} from "@/lib/achievements";

const HOME = "/home/dyego/portfolio";

// Sistema operacional (de mentira) do terminal: boas-vindas e neofetch.
export const OS_NAME = "DyegOS 1.0";

// Usuário e máquina, como na barra de título e na tela de boot.
export const PROMPT = "dyego@portfolio:~$ ";

const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

const usage = (ctx, text) => ({ kind: "err", text: fill(ctx.c.usage, { usage: text }) });

// --- Sistema de arquivos de mentira -----------------------------------------

const RESUME = "curriculo.pdf";
const SECRET = ".segredo.txt";
// Leva ao comando escondido "dicas", que libera as charadas no painel.
const HINTS_FILE = "dicas.txt";
const HINTS_OFF = ["off", "desligar", "esconder"];
const PROJECTS_DIR = "projects";

const FILES = [
  "about.txt",
  "skills.txt",
  "education.txt",
  "contact.txt",
  HINTS_FILE,
  RESUME,
];

// Seções da home para o "cd" (nome em inglês e em português → id da seção).
const SECTIONS = {
  "~": "inicio",
  home: "inicio",
  inicio: "inicio",
  about: "sobre",
  sobre: "sobre",
  projects: "projetos",
  projetos: "projetos",
  skills: "skills",
  education: "formacao",
  formacao: "formacao",
  contact: "contato",
  contato: "contato",
};
const SECTION_OPTIONS = "about, projects, skills, education, contact, ~";

const PROJECT_PATHS = projects.map((project) => `${PROJECTS_DIR}/${project.slug}`);

// Alvos do "open": currículo, redes sociais e páginas dos projetos.
const OPEN_TARGETS = [
  RESUME,
  ...socials.map((social) => social.name.toLowerCase()),
  ...PROJECT_PATHS,
];

// Tira "./", "~/" e "/" do fim: "./projects/" → "projects".
const normalize = (path = "") =>
  path.replace(/^(\.\/|~\/)/, "").replace(/\/+$/, "").toLowerCase();

const findProject = (path) => {
  const slug = normalize(path).replace(`${PROJECTS_DIR}/`, "");
  return projects.find((project) => project.slug === slug);
};

// Tempo desde que a página abriu: "3 min 12 s".
function formatUptime() {
  const total = Math.floor(performance.now() / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours) return `${hours} h ${minutes} min`;
  if (minutes) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
}

// --- Saídas reaproveitadas por mais de um comando ---------------------------

function skillsLines(ctx) {
  const { filters } = ctx.t.skills;
  const groups = Object.keys(filters).filter((key) => key !== "all");

  return [
    { kind: "accent", text: `${ctx.t.skills.heading}:` },
    ...groups.map((group) => ({
      parts: [
        { text: `  ${filters[group].padEnd(11)} `, kind: "muted" },
        {
          text: skills
            .filter((skill) => skill.category === group)
            .map((skill) => skill.name)
            .join(", "),
        },
      ],
    })),
  ];
}

function educationLines(ctx) {
  return [
    { kind: "accent", text: `${ctx.t.education.heading}:` },
    ...education.map((item) => {
      const where = [item.course[ctx.lang], item.institution, item.detail[ctx.lang]]
        .filter(Boolean)
        .join(" · ");
      const status = ctx.c.educationStatus[item.status] ?? item.status;

      return {
        parts: [
          { text: `  ${item.level[ctx.lang]}`, kind: "accent" },
          { text: where ? ` — ${where}` : "" },
          { text: ` [${status}]`, kind: item.status === "done" ? "ok" : "warn" },
        ],
      };
    }),
  ];
}

function contactLines(ctx) {
  return [
    {
      parts: [
        { text: `${ctx.c.contactEmail}: ` },
        { text: profile.email, href: `mailto:${profile.email}` },
      ],
    },
    {
      parts: [
        { text: `${ctx.c.contactForm}: ` },
        { text: "/contato", href: "/contato" },
      ],
    },
  ];
}

function linksLines(ctx) {
  return [
    { kind: "accent", text: ctx.c.linksTitle },
    ...socials.map((social) => ({
      parts: [
        { text: `  ${social.name.padEnd(10)} `, kind: "muted" },
        { text: social.url.replace(/^https:\/\/(www\.)?/, "").split("?")[0], href: social.url },
      ],
    })),
  ];
}

function projectLines(ctx, project) {
  return [
    { kind: "accent", text: project.title[ctx.lang] },
    project.description[ctx.lang],
    { kind: "muted", text: project.technologies.join(" · ") },
  ];
}

// ASCII das iniciais, ao lado das informações do neofetch.
const LOGO = [
  " ____  __  __ ",
  "|  _ \\|  \\/  |",
  "| | | | |\\/| |",
  "| |_| | |  | |",
  "|____/|_|  |_|",
];

function neofetchLines(ctx) {
  const n = ctx.c.neofetch;
  const user = "dyego@portfolio";

  const info = [
    { text: user, kind: "accent" },
    { text: "-".repeat(user.length), kind: "muted" },
    [n.os, `${OS_NAME} (Next.js 16)`],
    [n.kernel, "React 19"],
    [n.host, "Vercel"],
    [n.shell, "portfolio-sh 1.0"],
    [n.uptime, formatUptime()],
    [n.resolution, `${window.innerWidth}x${window.innerHeight}`],
    [n.theme, n.themes[readTheme()]],
    [n.language, n.languageName],
    [n.styles, "Sass (SCSS Modules)"],
    [n.fonts, "Geist, Geist Mono"],
    [n.stack, profile.stack],
    [n.terminal, "Console.js"],
  ];

  // Em telas estreitas o logo não cabe ao lado: só as informações.
  const withLogo = window.innerWidth >= 640;

  return info.map((row, index) => {
    const logo = withLogo
      ? [{ text: `${(LOGO[index] ?? "").padEnd(16)}`, kind: "accent" }]
      : [];
    const content = Array.isArray(row)
      ? [{ text: `${row[0]}: `, kind: "accent" }, { text: row[1] }]
      : [row];

    return { parts: [...logo, ...content] };
  });
}

// O coelho branco, no começo da trilha (coelho / matrix).
const RABBIT = [
  "   (\\(\\",
  "   ( o.o)",
  "   o_(\")(\")",
  "",
];

// Capítulo da trilha do Matrix: a primeira linha em destaque, a última (a
// pista para o próximo passo) em amarelo. "art" vem antes, na cor do texto.
function matrixChapter(ctx, lines, art = []) {
  ctx.print(
    art,
    lines.map((text, index) => {
      if (index === 0) return { kind: "accent", text };
      if (index === lines.length - 1) return { kind: "warn", text };
      return text;
    })
  );
}

// --- Comandos ---------------------------------------------------------------

// Grupos e ordem em que aparecem no help.
export const HELP_GROUPS = {
  me: ["whoami", "skills", "education", "projects", "links", "contact"],
  system: ["neofetch", "uptime", "date", "history", "lang", "clear", "exit"],
  files: ["ls", "cat", "cd", "open", "pwd"],
  // "hacker" fica de fora: chega-se a ele pela trilha do Matrix (coelho → neo
  // → vermelha), que começa na charada "Siga o coelho branco".
  fun: ["achievements", "rm", "echo"],
};

// Nomes alternativos (em português e os clássicos do Linux).
export const ALIASES = {
  ajuda: "help",
  "?": "help",
  sobre: "whoami",
  formacao: "education",
  projetos: "projects",
  redes: "links",
  social: "links",
  contato: "contact",
  fetch: "neofetch",
  sysinfo: "neofetch",
  info: "neofetch",
  data: "date",
  historico: "history",
  idioma: "lang",
  limpar: "clear",
  cls: "clear",
  sair: "exit",
  quit: "exit",
  dir: "ls",
  abrir: "open",
  cafe: "coffee",
  conquistas: "achievements",
  trofeus: "achievements",
  hints: "dicas",
  // Trilha do Matrix.
  coelho: "rabbit",
  matrix: "rabbit",
  azul: "bluepill",
  blue: "bluepill",
  vermelha: "redpill",
  vermelho: "redpill",
  red: "redpill",
};

export const COMMANDS = {
  help(ctx) {
    ctx.print({ kind: "accent", text: ctx.c.helpTitle });

    Object.entries(HELP_GROUPS).forEach(([group, names]) => {
      ctx.print(
        { kind: "muted", text: `\n  ${ctx.c.helpGroups[group]}` },
        names.map((name) => ({
          parts: [
            { text: `    ${name.padEnd(10)} `, kind: "ok" },
            { text: ctx.c.help[name] },
          ],
        }))
      );
    });

    ctx.print("", { kind: "muted", text: ctx.c.helpTip });
  },

  whoami(ctx) {
    ctx.print(
      { kind: "accent", text: profile.name },
      `${profile.role[ctx.lang]} · ${profile.location[ctx.lang]}`,
      profile.stack
    );
  },

  skills(ctx) {
    ctx.print(skillsLines(ctx));
  },

  education(ctx) {
    ctx.print(educationLines(ctx));
  },

  projects(ctx) {
    ctx.print(
      { kind: "accent", text: ctx.c.projectsTitle },
      projects.map((project) => ({
        parts: [
          { text: `  ${project.slug.padEnd(18)} `, kind: "ok" },
          { text: project.title[ctx.lang] },
        ],
      })),
      { kind: "muted", text: ctx.c.projectsTip }
    );
  },

  links(ctx) {
    ctx.print(linksLines(ctx));
  },

  contact(ctx) {
    ctx.print(contactLines(ctx));
  },

  neofetch(ctx) {
    ctx.print(neofetchLines(ctx));
  },

  uptime(ctx) {
    const load = [0.42, 0.37, 0.3]
      .map((base) => (base + Math.random() * 0.2).toFixed(2))
      .join(", ");
    ctx.print(fill(ctx.c.uptime, { time: formatUptime(), load }));
  },

  date(ctx) {
    const locale = ctx.lang === "en" ? "en-US" : "pt-BR";
    const text = new Intl.DateTimeFormat(locale, {
      dateStyle: "full",
      timeStyle: "medium",
    }).format(new Date());
    ctx.print(text);
  },

  history(ctx) {
    if (!ctx.history.length) {
      ctx.print({ kind: "muted", text: ctx.c.historyEmpty });
      return;
    }
    ctx.print(
      ctx.history.map((command, index) => ({
        parts: [
          { text: `${String(index + 1).padStart(4)}  `, kind: "muted" },
          { text: command },
        ],
      }))
    );
  },

  lang(ctx, [arg]) {
    const next = arg?.toLowerCase();
    if (!next) {
      ctx.print(ctx.c.langCurrent);
    } else if (next === "pt" || next === "en") {
      ctx.setLang(next);
      ctx.print({ kind: "ok", text: translations[next].console.langChanged });
    } else {
      ctx.print({ kind: "err", text: fill(ctx.c.langInvalid, { arg }) });
    }
  },

  clear(ctx) {
    ctx.clear();
  },

  exit(ctx) {
    ctx.close();
  },

  ls(ctx, args) {
    const showHidden = args.some((arg) => /^-\w*a/.test(arg));
    const target = normalize(args.find((arg) => !arg.startsWith("-")));

    if (target === PROJECTS_DIR) {
      ctx.print({
        parts: projects.map((project) => ({ text: `${project.slug}  `, kind: "ok" })),
      });
      return;
    }

    if (target && target !== ".") {
      ctx.print({ kind: "err", text: fill(ctx.c.notFile, { cmd: "ls", file: target }) });
      return;
    }

    ctx.print({
      parts: [
        ...(showHidden ? [{ text: ".  ..  " }, { text: `${SECRET}  `, kind: "muted" }] : []),
        { text: `${PROJECTS_DIR}/  `, kind: "accent" },
        ...FILES.map((file) => ({
          text: `${file}  `,
          kind: file === RESUME ? "warn" : undefined,
        })),
      ],
    });
  },

  cat(ctx, [arg]) {
    if (!arg) {
      ctx.print(usage(ctx, "cat <file>  (cat about.txt)"));
      return;
    }

    const file = normalize(arg);
    const about = ctx.t.about;
    const contents = {
      "about.txt": () => [about.p1, "", about.p2, "", about.p3],
      "skills.txt": () => skillsLines(ctx),
      "education.txt": () => educationLines(ctx),
      "contact.txt": () => contactLines(ctx),
      [SECRET]: () => ctx.c.secret.map((text) => ({ kind: "ok", text })),
      [HINTS_FILE]: () => ctx.t.achievements.hintsFile,
    };

    if (contents[file]) {
      ctx.print(contents[file]());
      if (file === SECRET) unlock("secret");
    } else if (file === RESUME) {
      ctx.print({ kind: "err", text: fill(ctx.c.binary, { file }) });
    } else if (file === PROJECTS_DIR) {
      ctx.print({ kind: "err", text: fill(ctx.c.isDir, { file }) });
    } else if (findProject(file)) {
      ctx.print(projectLines(ctx, findProject(file)));
    } else {
      ctx.print({ kind: "err", text: fill(ctx.c.notFile, { cmd: "cat", file: arg }) });
    }
  },

  cd(ctx, [arg = "~"]) {
    const section = SECTIONS[normalize(arg) || "~"];

    if (!section) {
      ctx.print({
        kind: "err",
        text: fill(ctx.c.cdUnknown, { dir: arg, options: SECTION_OPTIONS }),
      });
      return;
    }

    ctx.print({ kind: "ok", text: fill(ctx.c.cdGoing, { dir: arg }) });
    ctx.schedule(() => ctx.go(`#${section}`), 350);
  },

  open(ctx, [arg]) {
    const options = `${OPEN_TARGETS.slice(0, 1 + socials.length).join(", ")}, projects/<slug>`;

    if (!arg) {
      ctx.print(usage(ctx, `open <${options}>`));
      return;
    }

    const target = normalize(arg);
    const social = socials.find((s) => s.name.toLowerCase() === target);
    const project = findProject(target);

    let href = null;
    if (target === RESUME || target === "curriculo" || target === "resume") {
      href = profile.resumeUrl;
    } else if (social) {
      href = social.url;
    } else if (project) {
      href = `/projeto/${project.slug}`;
    }

    if (!href) {
      ctx.print({ kind: "err", text: fill(ctx.c.openUnknown, { target: arg, options }) });
      return;
    }

    ctx.print({ kind: "ok", text: fill(ctx.c.opening, { target: arg }) });

    // Página interna navega no próprio site; o resto abre em outra aba.
    if (project) ctx.schedule(() => ctx.go(href), 350);
    else window.open(href, "_blank", "noopener,noreferrer");
  },

  pwd(ctx) {
    ctx.print(HOME);
  },

  echo(ctx, args) {
    ctx.print(args.join(" "));
  },

  hacker(ctx) {
    if (readTheme() === "hacker") {
      writeTheme("default");
      ctx.print({ kind: "ok", text: ctx.c.hackerOff });
      return;
    }

    const lines = ctx.printSlowly(
      [
        ctx.c.hackerOn[0],
        ctx.c.hackerOn[1],
        { kind: "ok", text: ctx.c.hackerOn[2] },
        { kind: "muted", text: ctx.c.hackerOn[3] },
      ],
      () => unlock("hacker")
    );
    // Liga o tema junto com a linha "Acesso concedido".
    ctx.schedule(() => writeTheme("hacker"), lines.delayOf(2));
  },

  rm(ctx, args) {
    // Só o clássico "rm -rf /" (ou -fr) derruba o servidor de mentira.
    const isNuke = args.length === 2 && ["-rf", "-fr"].includes(args[0]) && args[1] === "/";
    const targets = args.filter((arg) => !arg.startsWith("-"));

    if (!targets.length) {
      ctx.print({ kind: "err", text: ctx.c.rmMissing });
      return;
    }
    if (!isNuke) {
      ctx.print({ kind: "err", text: fill(ctx.c.rmDenied, { target: targets.join(" ") }) });
      return;
    }

    ctx.setGlitch(true);
    ctx.printSlowly(
      [
        { kind: "warn", text: ctx.c.rmStart },
        ...ctx.c.rmSteps.map((step) => `${step} ... ok`),
        { kind: "err", text: ctx.c.rmDone },
        "",
        { kind: "ok", text: ctx.c.rmJoke },
      ],
      () => {
        ctx.setGlitch(false);
        unlock("rm");
      }
    );
  },

  achievements(ctx, [arg]) {
    const a = ctx.t.achievements;

    if (arg?.toLowerCase() === "reset") {
      resetAchievements();
      ctx.print({ kind: "ok", text: a.terminalReset });
      return;
    }

    const state = readAchievements();
    ctx.print(
      {
        kind: "accent",
        text: fill(a.terminalTitle, {
          count: countUnlocked(state),
          total: ACHIEVEMENTS.length,
        }),
      },
      ACHIEVEMENTS.map(({ id }) => {
        const done = Boolean(state.unlocked[id]);
        const item = a.items[id];
        const title = done ? item.title : a.secretTitle;
        // Como no painel: sem o comando "dicas", só a charada do terminal.
        const text = done ? item.desc : hintVisible(state, id) ? item.hint : "";

        return {
          parts: [
            { text: done ? "  [x] " : "  [ ] ", kind: done ? "ok" : "muted" },
            { text: `${title.padEnd(18)} `, kind: done ? undefined : "muted" },
            { text, kind: "muted" },
          ],
        };
      })
    );
  },

  // Escondido (fora do help; revelado pelo dicas.txt).
  // "dicas off" esconde de novo.
  dicas(ctx, [arg]) {
    const a = ctx.t.achievements;

    if (HINTS_OFF.includes(arg?.toLowerCase())) {
      if (lockHints()) ctx.print({ kind: "ok", text: a.hintsLocked });
      else ctx.print({ kind: "muted", text: a.hintsAlreadyOff });
      return;
    }

    if (unlockHints()) {
      ctx.print(
        { kind: "warn", text: a.hintsUnlocked },
        { kind: "muted", text: a.hintsOffTip }
      );
    } else {
      ctx.print({ kind: "muted", text: a.hintsAlready });
    }
  },

  // Escondidos (fora do help; revelados pelo .segredo.txt).
  sudo(ctx) {
    ctx.print({ kind: "err", text: ctx.c.sudo });
    unlock("sudo");
  },

  coffee(ctx) {
    ctx.print(
      { kind: "warn", text: "    ( (" },
      { kind: "warn", text: "     ) )" },
      { kind: "accent", text: "  ........" },
      { kind: "accent", text: "  |      |]" },
      { kind: "accent", text: "  \\      /" },
      { kind: "accent", text: "   `----'" },
      { kind: "ok", text: ctx.c.coffee }
    );
    unlock("coffee");
  },

  // Trilha do Matrix (escondida). Cada capítulo funciona sozinho, sem
  // guardar o passo: quem conhece o filme pode pular etapas. Só "hacker"
  // liga o tema; a pílula vermelha apenas dá a última pista.
  rabbit(ctx) {
    matrixChapter(ctx, ctx.c.matrix.rabbit, RABBIT);
  },

  neo(ctx) {
    matrixChapter(ctx, ctx.c.matrix.neo);
  },

  // Com o modo hacker ligado, a pílula azul o desliga: volta tudo ao "sonho".
  bluepill(ctx) {
    matrixChapter(ctx, ctx.c.matrix.bluePill);

    if (readTheme() === "hacker") {
      writeTheme("default");
      ctx.print({ kind: "muted", text: ctx.c.matrix.bluePillOff });
    }
  },

  redpill(ctx) {
    matrixChapter(ctx, ctx.c.matrix.redPill);
  },
};

// Nomes que o Tab completa: os do help mais o próprio help.
export const COMPLETIONS = ["help", ...Object.values(HELP_GROUPS).flat()];

// O que o Tab completa no argumento de cada comando.
export const ARG_COMPLETIONS = {
  cat: [...FILES.filter((file) => file !== RESUME), ...PROJECT_PATHS],
  cd: ["about", "projects", "skills", "education", "contact"],
  ls: [PROJECTS_DIR],
  open: [...OPEN_TARGETS],
  lang: ["pt", "en"],
  achievements: ["reset"],
  dicas: ["off"],
};
