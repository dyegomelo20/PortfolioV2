import { profile } from "@/data/portfolio";
import { translations } from "@/i18n/translations";
import { validateContact } from "@/lib/contato";

// Remetente padrão do Resend: funciona sem domínio verificado, mas só entrega
// para o e-mail dono da conta. Com domínio próprio, defina CONTACT_FROM.
const DEFAULT_FROM = "Portfólio <onboarding@resend.dev>";

// Limite do Discord para a descrição de um embed.
const DISCORD_DESCRIPTION_MAX = 4096;

// Envia para um canal do Discord via webhook.
//
// Nome e e-mail vão no topo da descrição, não em "fields": o Discord sempre
// desenha os fields depois da descrição, e a ideia é ler quem escreveu antes.
function sendToDiscord(webhookUrl, { name, email, subject, message }) {
  const header = `**Nome:** ${name}\n**E-mail:** ${email}\n\n`;
  const room = DISCORD_DESCRIPTION_MAX - header.length;
  const body =
    message.length > room ? `${message.slice(0, room - 1)}…` : message;
  const description = header + body;

  return fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Portfólio",
      // O texto vem do visitante: nada de @everyone ou menções.
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: `📬 ${subject}`,
          description,
          color: 0x6c5ce7,
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });
}

// Envia por e-mail via API do Resend.
function sendWithResend(apiKey, { name, email, subject, message }) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || DEFAULT_FROM,
      to: process.env.CONTACT_TO || profile.email,
      reply_to: email,
      subject: `[Portfólio] ${subject} — ${name}`,
      text: `${name} <${email}>\nAssunto: ${subject}\n\n${message}`,
    }),
  });
}

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Campo-armadilha: invisível para pessoas, preenchido por robôs. Finge
  // sucesso para o robô não tentar de novo.
  if (data?.website) {
    return Response.json({ ok: true });
  }

  const invalid = validateContact(data ?? {});
  if (Object.keys(invalid).length) {
    return Response.json({ error: "invalid", fields: invalid }, { status: 400 });
  }

  const contact = {
    name: data.name.trim(),
    email: data.email.trim(),
    subject: translations.pt.contactPage.subjects[data.subject],
    message: data.message.trim(),
  };

  // Discord tem prioridade; o Resend fica como alternativa configurável.
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;

  let send;
  let channel;
  if (webhookUrl) {
    send = () => sendToDiscord(webhookUrl, contact);
    channel = "Discord";
  } else if (resendKey) {
    send = () => sendWithResend(resendKey, contact);
    channel = "Resend";
  } else {
    console.error(
      "[contato] Configure DISCORD_WEBHOOK_URL ou RESEND_API_KEY."
    );
    return Response.json({ error: "unconfigured" }, { status: 503 });
  }

  const response = await send().catch(() => null);

  if (!response?.ok) {
    const detail = response ? await response.text() : "sem resposta";
    console.error(`[contato] Falha no ${channel}:`, response?.status, detail);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
