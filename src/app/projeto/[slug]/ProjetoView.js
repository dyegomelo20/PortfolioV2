"use client";

import { useEffect } from "react";
import Link from "next/link";
import { visitProject } from "@/lib/achievements";
import { useLanguage } from "@/context/LanguageContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { statusVariant } from "@/lib/status";
import Icones from "@/components/Icones/Icones";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import styles from "./projeto.module.scss";

export default function ProjetoView({ project }) {
  const { lang, t } = useLanguage();
  useDocumentTitle(`${project.title[lang]} — ${t.projectPage.titleSuffix}`);

  // Conquistas "Curioso" e "Colecionador".
  useEffect(() => {
    visitProject(project.slug);
  }, [project.slug]);

  return (
    <>
      <Navbar />
      <main id="conteudo" tabIndex={-1} className={styles.page}>
        <div className={styles.inner}>
          <Link href="/#projetos" className={styles.back}>
            {t.projectPage.back}
          </Link>

          <header className={styles.header}>
            <ul className={styles.statuses}>
              {project.status.map((s) => (
                <li key={s} data-variant={statusVariant(s)}>
                  {t.statuses[s]}
                </li>
              ))}
            </ul>
            <h1 className={styles.title}>{project.title[lang]}</h1>
            <p className={styles.description}>{project.description[lang]}</p>

            <ul className={styles.tags}>
              {project.technologies.map((tech) => (
                <li key={tech}>
                  <Icones type={tech} className={styles.techIcon} />
                  {tech}
                </li>
              ))}
            </ul>

            <div className={styles.actions}>
              {project.deploy && (
                <a
                  href={project.deploy}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primary}
                >
                  {t.projectPage.accessSite}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondary}
                >
                  <Icones type="github" className={styles.btnIcon} />
                  {t.projectPage.viewCode}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              )}
            </div>
          </header>

          {project.deploy ? (
            <section className={styles.previewSection}>
              <h2 className={styles.previewTitle}>{t.projectPage.previewTitle}</h2>
              <div className={styles.browser}>
                <div className={styles.browserBar}>
                  <span className={styles.dot} data-c="r" />
                  <span className={styles.dot} data-c="y" />
                  <span className={styles.dot} data-c="g" />
                  <span className={styles.url}>{project.deploy}</span>
                </div>
                <iframe
                  src={project.deploy}
                  title={`${t.projectPage.previewTitle} — ${project.title[lang]}`}
                  className={styles.iframe}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                />
              </div>
              <p className={styles.previewNote}>
                {t.projectPage.previewNoteA}
                <a href={project.deploy} target="_blank" rel="noopener noreferrer">
                  {t.projectPage.previewNoteLink}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
                .
              </p>
            </section>
          ) : (
            <section className={styles.noPreview}>
              <p>{t.projectPage.noPreview}</p>
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer">
                  {t.projectPage.viewOnGithub}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              )}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
