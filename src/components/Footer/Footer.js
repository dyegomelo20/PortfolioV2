"use client";

import { profile } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./Footer.module.scss";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>
          © {new Date().getFullYear()} {profile.name}. {t.footer.madeWith}
        </p>
      </div>
    </footer>
  );
}
