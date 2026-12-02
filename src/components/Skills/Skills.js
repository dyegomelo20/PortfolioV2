"use client";

import { useState } from "react";
import { skills } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { unlock } from "@/lib/achievements";
import Icones from "@/components/Icones/Icones";
import styles from "./Skills.module.scss";

// Ordem dos botões. "all" não é uma categoria dos dados: mostra tudo.
const FILTERS = ["all", "front", "back", "data", "devops"];

export default function Skills() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("all");

  const visible =
    filter === "all"
      ? skills
      : skills.filter((skill) => skill.category === filter);

  const count =
    filter === "all"
      ? t.skills.countAll.replace("{total}", skills.length)
      : t.skills.countFiltered
          .replace("{count}", visible.length)
          .replace("{total}", skills.length);

  return (
    <section id="skills" className={styles.skills}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <span className={styles.tag}>03.</span>
          <h2>{t.skills.heading}</h2>
        </header>

        <div className={styles.controls}>
          <div
            className={styles.filters}
            role="group"
            aria-label={t.skills.filterLabel}
          >
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                className={styles.chip}
                data-active={filter === key}
                aria-pressed={filter === key}
                onClick={() => {
                  setFilter(key);
                  if (key !== "all") unlock("filter");
                }}
              >
                {t.skills.filters[key]}
              </button>
            ))}
          </div>

          {/* Também serve de aviso para leitores de tela: a lista mudou. */}
          <span className={styles.count} aria-live="polite">
            {count}
          </span>
        </div>

        {/* A key remonta os itens a cada filtro, refazendo a entrada. */}
        <ul className={styles.list} key={filter}>
          {visible.map((skill, index) => (
            <li key={skill.name} className={styles.item} style={{ "--index": index }}>
              <span className={styles.itemIconTile}>
                <Icones type={skill.icon} className={styles.itemIcon} />
              </span>
              <span className={styles.itemName}>{skill.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
