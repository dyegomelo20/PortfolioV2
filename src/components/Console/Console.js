"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import {
  ALIASES,
  ARG_COMPLETIONS,
  COMMANDS,
  COMPLETIONS,
  OS_NAME,
  PROMPT,
} from "./commands";
import { onUnlock, unlock } from "@/lib/achievements";
import styles from "./Console.module.scss";

// Intervalo entre as linhas "animadas" (rm e hacker), em ms.
const SLOW_LINE = 380;

function TerminalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect
        x="2.5"
        y="4"
        width="19"
        height="16"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Uma parte de linha: texto colorido ou link.
function Part({ part }) {
  if (!part.href) {
    return <span data-kind={part.kind}>{part.text}</span>;
  }

  const external = /^(https?:|mailto:)/.test(part.href);
  return (
    <a
      href={part.href}
      className={styles.link}
      {...(external && !part.href.startsWith("mailto:")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {part.text}
    </a>
  );
}

export default function Console() {
  const { lang, setLang, t } = useLanguage();
  const c = t.console;
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [glitch, setGlitch] = useState(false);

  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const screenRef = useRef(null);
  const buttonRef = useRef(null);
  const nextId = useRef(0);
  const timers = useRef([]);
  const history = useRef([]);
  const historyPos = useRef(0);
  const openRef = useRef(false);
  // Textos atuais para o listener de conquistas, que é registrado uma vez só.
  const achievementsText = useRef(t.achievements);
  useEffect(() => {
    achievementsText.current = t.achievements;
  }, [t.achievements]);

  const print = (...entries) => {
    const items = entries.flat().map((entry) => ({
      id: nextId.current++,
      ...(typeof entry === "string" ? { kind: "out", text: entry } : entry),
    }));
    setLines((current) => [...current, ...items]);
  };

  const schedule = (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const cancelTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Imprime as linhas uma a uma, com o input travado até terminar.
  const printSlowly = (entries, onDone) => {
    const delayOf = (index) => (index + 1) * SLOW_LINE;

    setBusy(true);
    entries.forEach((entry, index) => schedule(() => print(entry), delayOf(index)));
    schedule(() => {
      setBusy(false);
      onDone?.();
    }, delayOf(entries.length));

    return { delayOf };
  };

  const openConsole = () => {
    if (!lines.length) print(c.intro.map((text) => text.replace("{os}", OS_NAME)));
    setOpen(true);
  };

  const closeConsole = () => {
    cancelTimers();
    setBusy(false);
    setGlitch(false);
    setOpen(false);
  };

  // Fecha o terminal e vai até uma seção (#id) ou página interna.
  const go = (href) => {
    closeConsole();

    if (href.startsWith("#")) {
      if (pathname === "/") {
        document.getElementById(href.slice(1))?.scrollIntoView();
      } else {
        router.push(`/${href}`);
      }
      return;
    }

    router.push(href);
  };

  // O <dialog> nativo prende o foco dentro dele e fecha no Esc.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const wasOpen = openRef.current;
    openRef.current = open;

    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
      unlock("terminal");
    } else if (!open) {
      if (dialog.open) dialog.close();
      // Depois do close(), que devolve o foco a quem o tinha antes de abrir
      // (às vezes o próprio <body>): o foco volta ao botão do terminal,
      // feche como fechar (×, Esc, exit, Ctrl+D ou clique fora).
      if (wasOpen) buttonRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Com o terminal aberto, as conquistas são anunciadas nele (o aviso do
  // canto ficaria atrás da janela).
  useEffect(
    () =>
      onUnlock((id) => {
        if (!openRef.current) return;
        const a = achievementsText.current;
        print({ kind: "warn", text: a.terminalLine.replace("{title}", a.items[id].title) });
        if (id === "completionist") print({ kind: "ok", text: a.allDone });
      }),
    []
  );

  // Sempre mostra a última linha.
  useEffect(() => {
    const screen = screenRef.current;
    if (screen) screen.scrollTop = screen.scrollHeight;
  }, [lines]);

  // Ao terminar uma animação, o foco volta para o input.
  useEffect(() => {
    if (open && !busy) inputRef.current?.focus();
  }, [open, busy]);

  useEffect(() => cancelTimers, []);

  // Ctrl+D abre o terminal e, aberto, fecha (como o fim de sessão de um
  // terminal de verdade). O listener é registrado uma vez; a ação mais
  // recente fica no ref.
  const toggleRef = useRef(null);
  useEffect(() => {
    toggleRef.current = () => {
      if (open) closeConsole();
      else openConsole();
    };
  });

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "d") return;

      // Em outro campo de texto (formulário de contato) o atalho fica quieto.
      const field = event.target.closest?.("input, textarea, select, [contenteditable]");
      if (field && field !== inputRef.current) return;

      // Sem isso o navegador abriria a janela de favoritos.
      event.preventDefault();
      toggleRef.current?.();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = (raw) => {
    const command = raw.trim();
    print({ kind: "cmd", text: raw });
    if (!command) return;

    history.current.push(command);
    historyPos.current = history.current.length;

    const [rawName, ...args] = command.split(/\s+/);
    const name = rawName.toLowerCase();
    const handler = COMMANDS[ALIASES[name] ?? name];

    if (!handler) {
      print({ kind: "err", text: c.notFound.replace("{cmd}", rawName) });
      return;
    }

    handler(
      {
        lang,
        t,
        c,
        history: history.current,
        print,
        printSlowly,
        schedule,
        setLang,
        setGlitch,
        go,
        clear: () => setLines([]),
        close: closeConsole,
      },
      args
    );
  };

  // Tab: completa o comando ou, depois do espaço, o argumento dele.
  const complete = () => {
    const [first = "", ...rest] = input.trimStart().split(/\s+/);
    const completingArg = rest.length > 0;
    const typed = (completingArg ? rest.at(-1) : first).toLowerCase();
    const options = completingArg
      ? (ARG_COMPLETIONS[ALIASES[first.toLowerCase()] ?? first.toLowerCase()] ?? [])
      : COMPLETIONS;

    const matches = options.filter((option) => option.startsWith(typed));
    if (!matches.length) return;

    if (matches.length === 1) {
      const done = completingArg ? `${first} ${matches[0]}` : `${matches[0]} `;
      setInput(done);
      return;
    }

    // Vários candidatos: completa o pedaço em comum e lista as opções.
    const common = matches.reduce((prefix, option) => {
      let i = 0;
      while (i < prefix.length && prefix[i] === option[i]) i += 1;
      return prefix.slice(0, i);
    });
    if (common.length > typed.length) {
      setInput(completingArg ? `${first} ${common}` : common);
    }
    print({ kind: "cmd", text: input }, { kind: "muted", text: matches.join("  ") });
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (busy) return;
      run(input);
      setInput("");
      return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const list = history.current;
      if (!list.length) return;

      const step = event.key === "ArrowUp" ? -1 : 1;
      const pos = Math.min(Math.max(historyPos.current + step, 0), list.length);
      historyPos.current = pos;
      setInput(list[pos] ?? "");
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      if (!busy) complete();
      return;
    }

    // Ctrl+L limpa a tela, como num terminal de verdade.
    if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  // Clicar na tela (sem selecionar texto) devolve o foco ao input.
  const focusInput = (event) => {
    if (event.target.closest("a")) return;
    if (!window.getSelection()?.toString()) inputRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        onClick={openConsole}
        aria-label={c.open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+D"
        title={`${c.open} (Ctrl+D)`}
      >
        <TerminalIcon />
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        data-glitch={glitch}
        aria-label={c.title}
        onClose={closeConsole}
        onClick={(event) => {
          // Clique no fundo escurecido (fora da janela) fecha.
          if (event.target === dialogRef.current) closeConsole();
        }}
      >
        <div className={styles.window}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.title}>{c.title}</span>
            <button
              type="button"
              className={styles.close}
              onClick={closeConsole}
              aria-label={c.close}
            >
              ×
            </button>
          </div>

          <div className={styles.screen} ref={screenRef} onClick={focusInput}>
            <div role="log" aria-live="polite">
              {lines.map((line) => {
                if (line.kind === "cmd") {
                  return (
                    <p key={line.id} className={styles.line}>
                      <span className={styles.prompt}>{PROMPT}</span>
                      {line.text}
                    </p>
                  );
                }

                if (line.parts) {
                  return (
                    <p key={line.id} className={styles.line}>
                      {line.parts.map((part, index) => (
                        <Part key={index} part={part} />
                      ))}
                    </p>
                  );
                }

                return (
                  <p key={line.id} className={styles.line} data-kind={line.kind}>
                    {line.text || " "}
                  </p>
                );
              })}
            </div>

            <label className={styles.inputLine} data-busy={busy}>
              <span className={styles.prompt} aria-hidden="true">
                {PROMPT}
              </span>
              <span className="sr-only">{c.inputLabel}</span>
              <input
                ref={inputRef}
                className={styles.input}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
                readOnly={busy}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
              />
            </label>
          </div>
        </div>
      </dialog>
    </>
  );
}
