"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useAchievements } from "@/hooks/useAchievements";
import { ACHIEVEMENTS, countUnlocked, hintVisible } from "@/lib/achievements";
import TrophyIcon from "./TrophyIcon";
// A janela usa a mesma moldura do terminal.
import shell from "@/components/Console/Console.module.scss";
import styles from "./Achievements.module.scss";

const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <rect
        x="5"
        y="11"
        width="14"
        height="9"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 11V8a4 4 0 0 1 8 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Botão do troféu na navbar e a janela com a lista de conquistas.
export default function Achievements() {
  const { t } = useLanguage();
  const a = t.achievements;
  const state = useAchievements();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  const total = ACHIEVEMENTS.length;
  const count = countUnlocked(state);
  const values = { count, total };

  // O <dialog> nativo prende o foco dentro dele e fecha no Esc.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        data-complete={count === total}
        onClick={() => setOpen(true)}
        aria-label={fill(a.button, values)}
        aria-haspopup="dialog"
        title={fill(a.button, values)}
      >
        {/* Só o ícone, sem contador: descobrir que há conquistas faz parte
            do jogo. A contagem fica no aria-label e no painel. */}
        <TrophyIcon />
      </button>

      <dialog
        ref={dialogRef}
        className={shell.dialog}
        aria-labelledby="conquistas-titulo"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // Clique no fundo escurecido (fora da janela) fecha.
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <div className={shell.window}>
          <div className={shell.bar}>
            <span className={shell.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <h2 id="conquistas-titulo" className={`${shell.title} ${styles.title}`}>
              {a.title}
            </h2>
            <button
              ref={closeRef}
              type="button"
              className={shell.close}
              onClick={() => setOpen(false)}
              aria-label={a.close}
            >
              ×
            </button>
          </div>

          <div className={styles.body}>
            <div className={styles.progress}>
              <p>{count === total ? a.allDone : fill(a.progress, values)}</p>
              <div
                className={styles.track}
                role="progressbar"
                aria-label={a.title}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={count}
                aria-valuetext={fill(a.progress, values)}
              >
                <span
                  className={styles.fill}
                  style={{ width: `${(count / total) * 100}%` }}
                />
              </div>
            </div>

            <ul className={styles.list}>
              {ACHIEVEMENTS.map(({ id }) => {
                const unlocked = Boolean(state.unlocked[id]);
                const item = a.items[id];
                const title = unlocked ? item.title : a.secretTitle;
                const text = unlocked
                  ? item.desc
                  : hintVisible(state, id)
                    ? item.hint
                    : null;

                return (
                  <li key={id} className={styles.item} data-unlocked={unlocked}>
                    <span className={styles.badge}>
                      {unlocked ? <CheckIcon /> : <LockIcon />}
                    </span>
                    <span>
                      <span className={styles.itemTitle}>{title}</span>
                      {text && <span className={styles.itemText}>{text}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>

            {count < total && !state.hints && <p className={styles.tip}>{a.tip}</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
