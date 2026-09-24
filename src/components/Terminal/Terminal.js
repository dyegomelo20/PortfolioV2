"use client";

import { useEffect, useMemo, useState } from "react";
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

// Coluna onde o valor começa: 2 de recuo + o leader + 1 espaço.
const VALUE_COLUMN = LEADER_WIDTH + 3;

function leader(label) {
  return `  ${`${label} `.padEnd(LEADER_WIDTH, ".")} `;
}

export default function Terminal() {
  const { lang, t } = useLanguage();
  const [typed, setTyped] = useState({ line: 0, chars: 0 });
  const instant = useReducedMotion();

  const lines = useMemo(() => {
    const { labels } = t.terminal;

    return [
      { kind: "cmd", prefix: "$ ", value: t.terminal.command },
      { kind: "out", prefix: leader(labels.name), value: profile.name },
      { kind: "out", prefix: leader(labels.role), value: profile.role[lang] },
      { kind: "out", prefix: leader(labels.stack), value: profile.stack },
      {
        kind: "out",
        prefix: leader(labels.location),
        value: profile.location[lang],
      },
      {
        kind: "out",
        prefix: leader(labels.status),
        value: t.terminal.status,
      },
      { kind: "cmd", prefix: "$ ", value: t.terminal.testCommand },
      { kind: "ok", prefix: "  ✓ ", value: t.terminal.testResult },
    ];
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

  // Digita caractere a caractere; recomeça quando "lines" muda.
  useEffect(() => {
    if (instant) return;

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
  }, [lines, instant]);

  const finished = instant || typed.line >= lines.length;
  const visible = finished ? lines.length : typed.line + 1;

  return (
    <div className={styles.terminal} aria-label={t.terminal.ariaLabel}>
      <div className={styles.bar} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      {/* Em telas estreitas a linha quebra; o CSS usa esta coluna para
          alinhar a continuação sob o valor, e não na margem. */}
      <pre
        className={styles.screen}
        style={{ "--value-column": `${VALUE_COLUMN}ch` }}
      >
        {lines.slice(0, visible).map((line, index) => {
          const typing = !finished && index === typed.line;
          const value = typing ? line.value.slice(0, typed.chars) : line.value;

          return (
            <span key={`${lang}-${index}`} className={styles.line}>
              <span className={styles[line.kind === "out" ? "muted" : line.kind]}>
                {line.prefix}
              </span>
              <span className={styles.value}>{value}</span>
              {typing && <b className={styles.caret} />}
            </span>
          );
        })}

        {finished && (
          <span className={styles.line}>
            <span className={styles.cmd}>$ </span>
            <b className={styles.caret} />
          </span>
        )}
      </pre>
    </div>
  );
}
