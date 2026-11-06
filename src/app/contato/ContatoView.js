"use client";

import { useState } from "react";
import Link from "next/link";
import { profile, socials } from "@/data/portfolio";
import { useLanguage } from "@/context/LanguageContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import Icones from "@/components/Icones/Icones";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import { MAX_MESSAGE, MAX_NAME, validateContact } from "@/lib/contato";
import styles from "./contato.module.scss";

// Só para exibição: tira protocolo, "www." e a query de rastreio que alguns
// perfis carregam (o link continua apontando para a URL completa).
function displayUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\?.*$/, "");
}
const EMPTY = { name: "", email: "", subject: "freelance", message: "" };

// Tempo até o botão voltar do aviso de "copiado" para o rótulo original.
const FEEDBACK_MS = 1800;

// Ordem visual dos campos validados e o id de cada um no DOM.
const FIELD_ORDER = ["name", "email", "message"];
const FIELD_IDS = { name: "nome", email: "email", message: "mensagem" };

export default function ContatoView() {
  const { lang, t } = useLanguage();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [composed, setComposed] = useState(null);
  const [feedback, setFeedback] = useState({});
  // idle → sending → sent | error. No erro, a mensagem montada vira o plano B.
  const [status, setStatus] = useState("idle");
  const [honeypot, setHoneypot] = useState("");

  const c = t.contactPage;
  useDocumentTitle(`${c.eyebrow} — ${profile.name}`);

  const update = (field) => (event) => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    // Some o erro assim que o campo é corrigido, sem esperar novo envio.
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  };

  const validate = () => {
    const found = {};
    for (const field of Object.keys(validateContact(values))) {
      found[field] = c.errors[field];
    }
    return found;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    const found = validate();
    setErrors(found);
    setComposed(null);

    if (Object.keys(found).length) {
      setStatus("idle");
      // Leva o foco ao primeiro campo com erro: no celular a mensagem pode
      // estar fora da tela, e o leitor de tela anuncia o erro ligado ao campo.
      const first = FIELD_ORDER.find((field) => found[field]);
      document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }

    setStatus("sending");

    let sent = false;
    try {
      const response = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot }),
      });
      sent = response.ok;
    } catch {
      // Sem rede: cai no plano B abaixo.
    }

    if (sent) {
      setStatus("sent");
      setValues(EMPTY);
      return;
    }

    const subject = c.subjects[values.subject];
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();

    setStatus("error");
    setComposed({
      body: `${c.subjectLabel}: ${subject}\n${c.nameLabel}: ${name} <${email}>\n\n${message}`,
      mailto: `mailto:${profile.email}?subject=${encodeURIComponent(
        `${c.mailSubjectPrefix} ${subject}`
      )}&body=${encodeURIComponent(`${message}\n\n— ${name} (${email})`)}`,
    });
  };

  // A área de transferência falha em contexto inseguro ou sem permissão;
  // nesse caso o texto continua na tela para o visitante copiar à mão.
  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback((prev) => ({ ...prev, [key]: c.copied }));
    } catch {
      setFeedback((prev) => ({ ...prev, [key]: c.copyFailed }));
    }

    setTimeout(() => {
      setFeedback((prev) => ({ ...prev, [key]: "" }));
    }, FEEDBACK_MS);
  };

  return (
    <>
      <Navbar />
      <main id="conteudo" tabIndex={-1} className={styles.page}>
        <div className={styles.inner}>
          <Link href="/" className={styles.back}>
            {c.back}
          </Link>

          <header className={styles.header}>
            <span className={styles.eyebrow}>{c.eyebrow}</span>
            <h1 className={styles.title}>{c.title}</h1>
            <p className={styles.lead}>{c.lead}</p>
          </header>

          <div className={styles.grid}>
            <section className={styles.channels}>
              <h2 className={styles.sectionTitle}>{c.channelsTitle}</h2>

              <div className={styles.channel}>
                <div className={styles.channelInfo}>
                  <span className={styles.channelLabel}>{c.emailLabel}</span>
                  <span className={styles.channelValue}>{profile.email}</span>
                </div>
                <button
                  type="button"
                  className={styles.mini}
                  onClick={() => copy("email", profile.email)}
                >
                  {feedback.email || c.copy}
                </button>
              </div>

              {socials.map((social) => (
                <div className={styles.channel} key={social.id}>
                  <div className={styles.channelInfo}>
                    <span className={styles.channelLabel}>
                      <Icones
                        type={social.icon}
                        className={styles.channelIcon}
                      />
                      {social.name}
                    </span>
                    <span className={styles.channelValue}>
                      {displayUrl(social.url)}
                    </span>
                  </div>
                  <a
                    className={styles.mini}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.open}
                    <span className="sr-only">
                      {" "}
                      {social.name} {t.newTab}
                    </span>
                  </a>
                </div>
              ))}

              <div className={styles.channel}>
                <div className={styles.channelInfo}>
                  <span className={styles.channelLabel}>{c.locationLabel}</span>
                  <span className={styles.channelValue}>
                    {profile.location[lang]}
                  </span>
                </div>
                <span className={styles.timezone}>UTC−3</span>
              </div>
            </section>

            <section className={styles.formSection}>
              <h2 className={styles.sectionTitle}>{c.formTitle}</h2>
              <p className={styles.formNote}>{c.formNote}</p>

              <form
                className={styles.form}
                onSubmit={handleSubmit}
                noValidate
                aria-busy={status === "sending"}
              >
                <p className={styles.requiredHint}>
                  <span className={styles.req} aria-hidden="true">
                    *
                  </span>{" "}
                  {c.requiredHint}
                </p>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label htmlFor="nome">
                      {c.nameLabel}
                      <span className={styles.req} aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="nome"
                      name="nome"
                      required
                      maxLength={MAX_NAME}
                      autoComplete="name"
                      placeholder={c.namePlaceholder}
                      value={values.name}
                      onChange={update("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "erro-nome" : undefined}
                    />
                    {errors.name && (
                      <span className={styles.error} id="erro-nome">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="email">
                      {c.emailLabel}
                      <span className={styles.req} aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      required
                      type="email"
                      autoComplete="email"
                      placeholder={c.emailPlaceholder}
                      value={values.email}
                      onChange={update("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "erro-email" : undefined}
                    />
                    {errors.email && (
                      <span className={styles.error} id="erro-email">
                        {errors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="assunto">{c.subjectLabel}</label>
                  <select
                    id="assunto"
                    name="assunto"
                    value={values.subject}
                    onChange={update("subject")}
                  >
                    {Object.entries(c.subjects).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="mensagem">
                    {c.messageLabel}
                    <span className={styles.req} aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id="mensagem"
                    name="mensagem"
                    required
                    maxLength={MAX_MESSAGE}
                    placeholder={c.messagePlaceholder}
                    value={values.message}
                    onChange={update("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message
                        ? "erro-mensagem contador-mensagem"
                        : "contador-mensagem"
                    }
                  />
                  <span className={styles.counter} id="contador-mensagem">
                    {values.message.length}/{MAX_MESSAGE}
                  </span>
                  {errors.message && (
                    <span className={styles.error} id="erro-mensagem">
                      {errors.message}
                    </span>
                  )}
                </div>

                {/* Armadilha para robôs: fora da tela e fora da navegação. */}
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(event) => setHoneypot(event.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={status === "sending"}
                >
                  {status === "sending" && (
                    <span className={styles.spinner} aria-hidden="true" />
                  )}
                  {status === "sending" ? c.sending : c.submit}
                </button>

                {status === "sent" && (
                  <div
                    className={styles.result}
                    data-variant="success"
                    role="status"
                  >
                    <p>
                      <span className={styles.resultIcon} aria-hidden="true">
                        ✓
                      </span>
                      <strong>{c.sentTitle}</strong> {c.sentText}
                    </p>
                  </div>
                )}

                {composed && (
                  <div
                    className={styles.result}
                    data-variant="error"
                    role="alert"
                  >
                    <p>
                      <span className={styles.resultIcon} aria-hidden="true">
                        !
                      </span>
                      <strong>{c.resultTitle}</strong> {c.resultText}
                    </p>
                    <pre className={styles.preview}>{composed.body}</pre>
                    <div className={styles.resultActions}>
                      <button
                        type="button"
                        className={styles.mini}
                        onClick={() => copy("message", composed.body)}
                      >
                        {feedback.message || c.copyMessage}
                      </button>
                      <a className={styles.mini} href={composed.mailto}>
                        {c.openMail}
                      </a>
                    </div>
                  </div>
                )}
              </form>

              {/* Trocar só o texto do botão não é anunciado com confiança:
                  esta região repete o aviso de "copiado" para leitores de tela. */}
              <span className="sr-only" aria-live="polite">
                {feedback.email || feedback.message || ""}
              </span>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
