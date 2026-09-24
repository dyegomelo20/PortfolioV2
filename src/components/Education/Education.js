"use client";

import { education } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./Education.module.scss";

const variantMap = { done: "done", wip: "wip", plan: "plan" };

export default function Education() {
  const { lang, t } = useLanguage();

  return (
    <section id="formacao" className={styles.education}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <span className={styles.tag}>04.</span>
          <h2>{t.education.heading}</h2>
        </header>

        <ol className={styles.timeline}>
          {education.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.marker} aria-hidden="true" />
              <div className={styles.content}>
                <div className={styles.topRow}>
                  <span className={styles.level}>{item.level[lang]}</span>
                  {item.status && (
                    <span
                      className={styles.status}
                      data-variant={variantMap[item.status] || "plan"}
                    >
                      {t.statuses[item.status]}
                    </span>
                  )}
                </div>

                {item.course[lang] && (
                  <h3 className={styles.course}>{item.course[lang]}</h3>
                )}

                {item.institution && (
                  <p className={styles.institution}>{item.institution}</p>
                )}
                {item.detail[lang] && (
                  <p className={styles.detail}>{item.detail[lang]}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
