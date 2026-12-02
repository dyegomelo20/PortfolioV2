"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { onUnlock } from "@/lib/achievements";
import TrophyIcon from "./TrophyIcon";
import styles from "./Achievements.module.scss";

// Tempo que cada aviso fica na tela, em ms.
const DURATION = 5000;

// Com uma janela modal aberta (o terminal), o aviso ficaria atrás dela e
// fora do alcance do leitor de tela: ali quem anuncia é o próprio terminal.
function modalOpen() {
  try {
    return Boolean(document.querySelector("dialog:modal"));
  } catch {
    return Boolean(document.querySelector("dialog[open]"));
  }
}

// Aviso no canto da tela quando uma conquista sai. Vários em seguida entram
// numa fila e aparecem um de cada vez.
export default function AchievementToast() {
  const { t } = useLanguage();
  const a = t.achievements;
  const [queue, setQueue] = useState([]);
  const current = queue[0];

  useEffect(
    () =>
      onUnlock((id) => {
        if (modalOpen()) return;
        setQueue((items) => [...items, { key: `${id}-${Date.now()}`, id }]);
      }),
    []
  );

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setQueue((items) => items.slice(1)), DURATION);
    return () => clearTimeout(timer);
  }, [current]);

  const item = current && a.items[current.id];

  return (
    // A região existe desde o início para o anúncio funcionar.
    <div role="status" aria-live="polite">
      {item && (
        <div
          key={current.key}
          className={styles.toast}
          data-meta={current.id === "completionist"}
        >
          <span className={styles.toastIcon}>
            <TrophyIcon size={22} />
          </span>
          <span>
            <span className={styles.toastLabel}>{a.unlocked}</span>
            <span className={styles.toastTitle}>{item.title}</span>
            <span className={styles.toastText}>
              {current.id === "completionist" ? a.allDone : item.desc}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
