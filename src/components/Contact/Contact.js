"use client";

import Link from "next/link";
import { profile, socials } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import Icones from "@/components/Icones/Icones";
import styles from "./Contact.module.scss";

export default function Contact() {
  const { t } = useLanguage();

  return (
    <section id="contato" className={styles.contact}>
      <div className={styles.inner}>
        <span className={styles.tag}>{t.contact.tag}</span>
        <h2 className={styles.title}>{t.contact.title}</h2>
        <p className={styles.text}>{t.contact.text}</p>

        <div className={styles.actions}>
          <Link className={styles.cta} href="/contato">
            {t.contact.openForm}
          </Link>
          <a className={styles.mail} href={`mailto:${profile.email}`}>
            {profile.email}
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
    </section>
  );
}
