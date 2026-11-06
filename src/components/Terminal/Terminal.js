"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./Terminal.module.scss";

// Velocidade da digitação (ms por caractere) e pausa ao terminar cada linha.
const SPEED_CMD = 38;
const SPEED_OUT = 12;
const PAUSE_CMD = 380;
const PAUSE_OUT = 90;

// Largura do "dot leader" (Nome ..............) para alinhar os valores.
const LEADER_WIDTH = 22;

// Fração do terminal que precisa estar visível para o comando "rodar".
const VISIBLE_TO_START = 0.4;

// Coluna onde o valor começa: 2 de recuo + o leader + 1 espaço.
const VALUE_COLUMN = LEADER_WIDTH + 3;

function leader(label) {
  return `  ${`${label} `.padEnd(LEADER_WIDTH, ".")} `;
}

export default function Terminal() {
  const { lang, t } = useLanguage();
  const [typed, setTyped] = useState({ line: 0, chars: 0 });
  const instant = useReducedMotion();
  const rootRef = useRef(null);
  // O terminal fica abaixo da dobra: até o visitante chegar nele, espera com
  // o cursor piscando no prompt, e só então "executa" o comando.
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || started) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setStarted(true);
        observer.disconnect();
      },
      { threshold: VISIBLE_TO_START }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [started]);

  const lines = useMemo(() => {
    const { labels } = t.terminal;

    return [
      { kind: "cmd", prefix: "$ ", value: t.terminal.command },
      { kind: "out", label: labels.name, value: profile.name },
      { kind: "out", label: labels.role, value: profile.role[lang] },
      { kind: "out", label: labels.stack, value: profile.stack },
      { kind: "out", label: labels.location, value: profile.location[lang] },
      { kind: "out", label: labels.status, value: t.terminal.status },
      { kind: "cmd", prefix: "$ ", value: t.terminal.testCommand },
      { kind: "ok", prefix: "  ✓ ", value: t.terminal.testResult },
    ].map((line) =>
      line.label ? { ...line, prefix: leader(line.label) } : line
    );
  }, [lang, t]);

  // Zera o texto já digitado quando o idioma muda, senão as linhas antigas
  // ficariam na tela até a nova digitação alcançá-las. O ajuste vai aqui na
  // renderização, e não no efeito: setState no corpo de um efeito encadeia
  // renderizações (https://react.dev/learn/you-might-not-need-an-effect).
  const [typedFor, setTypedFor] = useState(lines);

  if (typedFor !== lines) {
    setTypedFor(lines);
    setTyped({ line: 0, chars: 0 });
  }

  // Digita caractere a caractere depois de entrar na tela; recomeça quando
  // "lines" muda (troca de idioma).
  useEffect(() => {
    if (instant || !started) return;

    let line = 0;
    let chars = 0;
    let timer;

    const tick = () => {
      const current = lines[line];
      if (!current) return;

      chars += 1;
      setTyped({ line, chars });

      const isCmd = current.kind === "cmd";

      if (chars < current.value.length) {
        timer = setTimeout(tick, isCmd ? SPEED_CMD : SPEED_OUT);
        return;
      }

      line += 1;
      chars = 0;

      if (line >= lines.length) {
        setTyped({ line, chars: 0 });
        return;
      }

      timer = setTimeout(tick, isCmd ? PAUSE_CMD : PAUSE_OUT);
    };

    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, [lines, instant, started]);

  const finished = instant || typed.line >= lines.length;

  // Resumo completo para leitores de tela, que não acompanham a digitação.
  const summary = `${t.terminal.ariaLabel}. ${lines
    .filter((line) => line.kind === "out")
    .map((line) => `${line.label}: ${line.value}`)
    .join("; ")}.`;

  return (
    <div className={styles.terminal} ref={rootRef}>
      <p className="sr-only">{summary}</p>

      <div className={styles.bar} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      {/* Todas as linhas são renderizadas desde o início, com o que falta
          digitar invisível: a altura final fica reservada e o hero não pula.
          Em telas estreitas a linha quebra; o CSS usa a coluna do valor para
          alinhar a continuação sob ele, e não na margem. */}
      <pre
        className={styles.screen}
        style={{ "--value-column": `${VALUE_COLUMN}ch` }}
        aria-hidden="true"
      >
        {lines.map((line, index) => {
          const done = finished || index < typed.line;
          const typing = !done && index === typed.line;
          const shown = done ? line.value.length : typing ? typed.chars : 0;

          return (
            <span
              key={`${lang}-${index}`}
              className={styles.line}
              data-pending={!done && !typing}
            >
              <span className={styles[line.kind === "out" ? "muted" : line.kind]}>
                {line.prefix}
              </span>
              <span className={styles.value}>{line.value.slice(0, shown)}</span>
              {typing && <b className={styles.caret} />}
              <span className={styles.pending}>{line.value.slice(shown)}</span>
            </span>
          );
        })}

        <span className={styles.line} data-pending={!finished}>
          <span className={styles.cmd}>$ </span>
          <b className={styles.caret} />
        </span>
      </pre>
    </div>
  );
}
