"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks, profile } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { useActiveSection } from "@/hooks/useActiveSection";
import Console from "@/components/Console/Console";
import Achievements from "@/components/Achievements/Achievements";
import { useSectionVisits } from "@/hooks/useSectionVisits";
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
  const toggleRef = useRef(null);

  // Conquista "Explorador".
  useSectionVisits(SECTION_IDS, isHome);

  // Com o menu aberto, Esc fecha e devolve o foco ao botão que o abriu.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
      {/* Primeiro item do Tab: pula a navegação direto para o conteúdo. */}
      <a href="#conteudo" className={styles.skip}>
        {t.skipLink}
      </a>
      <nav className={styles.nav} aria-label={t.navLabel}>
        <Anchor
          href={hrefFor("#inicio")}
          className={styles.brand}
          onClick={() => setOpen(false)}
        >
          <span className={styles.brandMark}>{initials}</span>
          <span className={styles.brandName}>{profile.name}</span>
        </Anchor>

        <ul id="menu-principal" className={styles.links} data-open={open}>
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
          <Console />
          <Achievements />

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
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="menu-principal"
            aria-label={t.menuLabel}
            onClick={() => setOpen((v) => !v)}
          >
            <span data-open={open} />
          </button>
        </div>
      </nav>
    </header>
  );
}
