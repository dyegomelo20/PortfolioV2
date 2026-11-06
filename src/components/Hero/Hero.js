"use client";

import { profile, socials } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import Icones from "@/components/Icones/Icones";
import Terminal from "@/components/Terminal/Terminal";
import styles from "./Hero.module.scss";

export default function Hero() {
  const { lang, t } = useLanguage();
  useDocumentTitle(`${profile.name} — ${profile.role[lang]}`);

  return (
    <section id="inicio" className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.greeting}>{t.hero.greeting}</p>
          <h1 className={styles.name}>{profile.name}</h1>
          {/* Parágrafo, não h2: o cargo é subtítulo, não abre uma seção. */}
          <p className={styles.role}>{profile.role[lang]}</p>
          <p className={styles.tagline}>{profile.tagline[lang]}</p>

          <div className={styles.actions}>
            <a href="#projetos" className={styles.primary}>
              {t.hero.viewProjects}
            </a>
            <a href="#contato" className={styles.secondary}>
              {t.hero.contactMe}
            </a>
          </div>

          <ul className={styles.socials}>
            {socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icones type={s.icon} className={styles.icon} />
                  <span>{s.name}</span>
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.terminalSlot}>
          <Terminal />
        </div>
      </div>
    </section>
  );
}
