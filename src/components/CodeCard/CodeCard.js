"use client";

import { profile } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./CodeCard.module.scss";

// Card decorativo estilo editor: um objeto JS que descreve o desenvolvedor.
export default function CodeCard() {
  const { lang, t } = useLanguage();

  return (
    <div className={styles.window} aria-hidden="true">
      <div className={styles.bar}>
        <span className={styles.dot} data-c="r" />
        <span className={styles.dot} data-c="y" />
        <span className={styles.dot} data-c="g" />
        <span className={styles.file}>dyego.js</span>
      </div>

      <pre className={styles.code}>
        <code>
          <span className={styles.ln}>
            <span className={styles.kw}>const</span>{" "}
            <span className={styles.var}>dyego</span>{" "}
            <span className={styles.punc}>=</span>{" "}
            <span className={styles.punc}>{"{"}</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>role</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.str}>&apos;{profile.role[lang]}&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>location</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.str}>&apos;{profile.location[lang]}&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          {/* O array fica quebrado em várias linhas para o card não
              precisar de rolagem horizontal. */}
          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>stack</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.punc}>[</span>
          </span>

          <span className={styles.ln}>
            {"    "}
            <span className={styles.str}>&apos;Laravel&apos;</span>
            <span className={styles.punc}>,</span>{" "}
            <span className={styles.str}>&apos;PostgreSQL&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"    "}
            <span className={styles.str}>&apos;React&apos;</span>
            <span className={styles.punc}>,</span>{" "}
            <span className={styles.str}>&apos;Next.js&apos;</span>
            <span className={styles.punc}>,</span>{" "}
            <span className={styles.str}>&apos;Docker&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.punc}>]</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>focus</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.punc}>[</span>
          </span>

          <span className={styles.ln}>
            {"    "}
            <span className={styles.str}>&apos;{t.codeCard.cleanCode}&apos;</span>
            <span className={styles.punc}>,</span>{" "}
            <span className={styles.str}>&apos;{t.codeCard.bestPractices}&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.punc}>]</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>learning</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.str}>&apos;{t.codeCard.always}&apos;</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            {"  "}
            <span className={styles.key}>available</span>
            <span className={styles.punc}>:</span>{" "}
            <span className={styles.bool}>true</span>
            <span className={styles.punc}>,</span>
          </span>

          <span className={styles.ln}>
            <span className={styles.punc}>{"}"}</span>
            <span className={styles.punc}>;</span>
          </span>
        </code>
      </pre>
    </div>
  );
}
