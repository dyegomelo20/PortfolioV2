"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks, profile } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { useActiveSection } from "@/hooks/useActiveSection";
import styles from "./Navbar.module.scss";

// Fora do componente: a referência precisa ser estável entre renders.
const SECTION_IDS = navLinks.map((link) => link.href.replace("#", ""));

// Nas páginas internas não há seções para observar: o destaque vem da rota.
function sectionForPath(pathname) {
  if (pathname.startsWith("/contato")) return "contato";
  if (pathname.startsWith("/projeto/")) return "projetos";
  return null;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const observed = useActiveSection(SECTION_IDS);
  const active = isHome ? observed : sectionForPath(pathname);

  // Na home as âncoras só rolam a página; fora dela, voltam à home na seção.
  const Anchor = isHome ? "a" : Link;
  const hrefFor = (hash) => (isHome ? hash : `/${hash}`);

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <Anchor
          href={hrefFor("#inicio")}
          className={styles.brand}
          onClick={() => setOpen(false)}
        >
          <span className={styles.brandMark}>{initials}</span>
          <span className={styles.brandName}>{profile.name}</span>
        </Anchor>

        <ul className={styles.links} data-open={open}>
          {navLinks.map((link) => {
            const isActive = active === link.href.replace("#", "");

            return (
              <li key={link.key}>
                <Anchor
                  href={hrefFor(link.href)}
                  onClick={() => setOpen(false)}
                  data-active={isActive}
                  aria-current={isActive ? "true" : undefined}
                >
                  {t.nav[link.key]}
                </Anchor>
              </li>
            );
          })}
        </ul>

        <div className={styles.actions}>
          <div
            className={styles.langToggle}
            role="group"
            aria-label={t.langToggle}
          >
            <button
              type="button"
              data-active={lang === "pt"}
              onClick={() => setLang("pt")}
              aria-pressed={lang === "pt"}
            >
              PT
            </button>
            <button
              type="button"
              data-active={lang === "en"}
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
            >
              EN
            </button>
          </div>

          <button
            className={styles.toggle}
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span data-open={open} />
          </button>
        </div>
      </nav>
    </header>
  );
}
