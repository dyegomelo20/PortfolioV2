"use client";

import { skills } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import Icones from "@/components/Icones/Icones";
import styles from "./Skills.module.scss";

export default function Skills() {
  const { t } = useLanguage();

  return (
    <section id="skills" className={styles.skills}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <span className={styles.tag}>03.</span>
          <h2>{t.skills.heading}</h2>
        </header>

        <ul className={styles.list}>
          {skills.map((skill) => (
            <li key={skill.name} className={styles.item}>
              <Icones type={skill.icon} className={styles.itemIcon} />
              <span className={styles.itemName}>{skill.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
