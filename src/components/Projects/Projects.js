"use client";

import { useState } from "react";
import Link from "next/link";
import { projects } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import Icones from "@/components/Icones/Icones";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { statusVariant } from "@/lib/status";
import ProjectCover from "./ProjectCover";
import styles from "./Projects.module.scss";

// Inclinação máxima do cartão sob o cursor, em graus.
const TILT = 6;

export default function Projects() {
  const { lang, t } = useLanguage();
  const [hovered, setHovered] = useState(null);
  const reduced = useReducedMotion();

  const tilt = (event) => {
    // Só com mouse: no toque o cartão inclinava e ficava torto até soltar.
    if (reduced || event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -TILT;
    const ry = ((event.clientX - rect.left) / rect.width - 0.5) * TILT;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
  };

  const reset = (event) => {
    event.currentTarget.style.transform = "";
    setHovered(null);
  };

  return (
    <section id="projetos" className={styles.projects}>
      <div className={styles.inner}>
        <header className={styles.heading}>
          <span className={styles.tag}>02.</span>
          <h2>{t.projects.heading}</h2>
        </header>

        <div className={styles.grid}>
          {projects.map((project) => (
            <article
              key={project.id}
              className={styles.card}
              data-featured={project.featured}
              onPointerEnter={() => setHovered(project.id)}
              onPointerMove={tilt}
              onPointerLeave={reset}
            >
              {/* Capa gerada em canvas: cada projeto tem um desenho próprio
                  (project.id é a semente) e as ondas se movem no hover. */}
              <div className={styles.banner}>
                <ProjectCover seed={project.id} active={hovered === project.id} />
                {project.featured && (
                  <span className={styles.featured}>{t.projects.featured}</span>
                )}
              </div>

              <div className={styles.body}>
                <ul className={styles.statuses}>
                  {project.status.map((s) => (
                    <li key={s} data-variant={statusVariant(s)}>
                      {t.statuses[s]}
                    </li>
                  ))}
                </ul>

                <h3 className={styles.cardTitle}>
                  <Link href={`/projeto/${project.slug}`}>
                    {project.title[lang]}
                  </Link>
                </h3>
                <p className={styles.cardDesc}>{project.description[lang]}</p>

                <ul className={styles.tags}>
                  {project.technologies.map((tech) => (
                    <li key={tech}>
                      <Icones type={tech} className={styles.techIcon} />
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className={styles.cardLinks}>
                  <Link
                    href={`/projeto/${project.slug}`}
                    className={styles.detailLink}
                  >
                    {t.projects.detail}
                  </Link>
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.projects.code}
                      <span className="sr-only"> {t.newTab}</span>
                    </a>
                  )}
                  {project.deploy && (
                    <a
                      href={project.deploy}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.demoLink}
                    >
                      {t.projects.online}
                      <span className="sr-only"> {t.newTab}</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
