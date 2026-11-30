"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { BOOT_STORAGE_KEY } from "@/lib/boot";
import styles from "./BootScreen.module.scss";

// Ritmo da animação (ms).
const START_DELAY = 300;
const SPEED_CMD = 32;
const PAUSE_AFTER_CMD = 250;
const STEP_INTERVAL = 170;
const HOLD_AT_END = 650;
const FADE_OUT = 450;

const noopSubscribe = () => () => {};
const readSkipped = () => document.documentElement.dataset.boot === "done";
const serverSkipped = () => false;

export default function BootScreen() {
  const { t } = useLanguage();
  const { command, steps, welcome, skip } = t.boot;

  // Lido do atributo que o script inline já gravou: no servidor e na
  // hidratação vale "false", e o valor real chega logo em seguida.
  const skipped = useSyncExternalStore(noopSubscribe, readSkipped, serverSkipped);

  const [progress, setProgress] = useState({ chars: 0, steps: 0, welcome: false });
  const [phase, setPhase] = useState("running"); // running → leaving → gone
  const leaveTimer = useRef(null);

  const finish = useCallback(() => {
    setPhase((current) => {
      if (current !== "running") return current;

      try {
        sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
      } catch {
        // Armazenamento bloqueado: o boot só volta a aparecer na próxima visita.
      }

      leaveTimer.current = setTimeout(() => {
        document.documentElement.setAttribute("data-boot", "done");
        setPhase("gone");
      }, FADE_OUT);

      return "leaving";
    });
  }, []);

  // Sequência: digita o comando, imprime as linhas [ OK ] e encerra.
  useEffect(() => {
    if (skipped) return;

    const timers = [];
    let at = START_DELAY;
    const schedule = (ms, fn) => timers.push(setTimeout(fn, ms));

    for (let c = 1; c <= command.length; c += 1) {
      at += SPEED_CMD;
      schedule(at, () => setProgress((p) => ({ ...p, chars: c })));
    }

    at += PAUSE_AFTER_CMD;

    for (let s = 1; s <= steps.length; s += 1) {
      at += STEP_INTERVAL;
      schedule(at, () => setProgress((p) => ({ ...p, steps: s })));
    }

    at += STEP_INTERVAL;
    schedule(at, () => setProgress((p) => ({ ...p, welcome: true })));
    schedule(at + HOLD_AT_END, finish);

    return () => timers.forEach(clearTimeout);
  }, [skipped, command, steps, finish]);

  // Qualquer tecla ou clique pula o boot.
  useEffect(() => {
    if (skipped || phase !== "running") return;

    window.addEventListener("keydown", finish);
    return () => window.removeEventListener("keydown", finish);
  }, [skipped, phase, finish]);

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  if (skipped || phase === "gone") return null;

  const typing = progress.chars < command.length;

  return (
    <div
      className={styles.boot}
      data-leaving={phase === "leaving"}
      onClick={finish}
      aria-hidden="true"
    >
      <pre className={styles.screen}>
        <span className={styles.line}>
          <span className={styles.prompt}>dyego@portfolio:~$ </span>
          {command.slice(0, progress.chars)}
          {typing && <b className={styles.caret} />}
        </span>

        {steps.slice(0, progress.steps).map((step) => (
          <span key={step} className={styles.line}>
            <span className={styles.status}>
              [<span className={styles.ok}>  OK  </span>]
            </span>{" "}
            {step}
          </span>
        ))}

        {progress.welcome && (
          <span className={`${styles.line} ${styles.welcome}`}>
            {welcome} <b className={styles.caret} />
          </span>
        )}

        {!typing && !progress.welcome && <b className={styles.caret} />}
      </pre>

      <p className={styles.hint}>{skip}</p>
    </div>
  );
}
