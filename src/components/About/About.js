"use client";

import { useLanguage } from "@/context/LanguageContext";
import CodeCard from "@/components/CodeCard/CodeCard";
import styles from "./About.module.scss";

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="sobre" className={styles.about}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <span className={styles.tag}>01.</span>
          <h2>{t.about.heading}</h2>
        </header>

        <div className={styles.grid}>
          <div className={styles.text}>
            <p>{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <p>{t.about.p3}</p>
          </div>

          <CodeCard />
        </div>
      </div>
    </section>
  );
}
