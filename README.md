# Portfólio — Next.js + SCSS Modules

Portfólio pessoal construído com **Next.js (App Router)**, **JavaScript** e **SCSS Modules**.

## Stack

- [Next.js 16](https://nextjs.org/) — App Router
- React 19
- JavaScript (sem TypeScript)
- SCSS Modules (`sass`)

## Como rodar

```bash
npm install      # instala dependências (já feito)
npm run dev      # ambiente de desenvolvimento em http://localhost:3000
npm run build    # build de produção
npm start        # roda o build de produção
```

## Formulário de contato (Discord ou Resend)

O formulário de `/contato` envia pela rota `POST /api/contato`. O destino é um
canal do Discord (via webhook) ou um e-mail (via [Resend](https://resend.com));
se as duas variáveis estiverem definidas, vale o Discord. Configure no `.env`
(já ignorado pelo git) e também nas variáveis de ambiente da hospedagem:

| Variável              | Obrigatória      | Para quê                                                          |
| --------------------- | ---------------- | ----------------------------------------------------------------- |
| `DISCORD_WEBHOOK_URL` | uma das duas     | URL do webhook do canal (Discord → Integrações → Webhooks).       |
| `RESEND_API_KEY`      | uma das duas     | Chave da API do Resend (`re_...`).                                |
| `CONTACT_TO`     | não         | Quem recebe. Padrão: `profile.email` de `src/data/portfolio.js`.         |
| `CONTACT_FROM`   | não         | Remetente. Padrão: `onboarding@resend.dev`, que exige domínio verificado para mudar. |

Sem domínio verificado, o Resend só entrega para o e-mail dono da conta.
Sem nenhuma das duas, a rota responde 503 e o formulário oferece copiar o
texto ou abrir no app de e-mail. A hospedagem precisa rodar o servidor do
Next (ex.: Vercel); exportação estática não serve.

## Estrutura

```
src/
├── app/
│   ├── layout.js          # layout raiz + metadados
│   ├── page.js            # monta todas as seções
│   └── globals.scss       # estilos globais
├── components/            # um componente por pasta (JS + SCSS Module)
│   ├── Navbar/
│   ├── Hero/
│   ├── About/
│   ├── Projects/
│   ├── Skills/
│   ├── Contact/
│   └── Footer/
├── data/
│   └── portfolio.js       # ⭐ EDITE AQUI seus dados (nome, projetos, skills...)
└── styles/
    ├── _variables.scss    # cores, fontes, breakpoints
    └── _mixins.scss       # mixins reutilizáveis (container, section, card)
```

## Personalização

Quase tudo que você precisa mudar está em **`src/data/portfolio.js`**:
nome, cargo, bio, links sociais, lista de projetos e habilidades.

Para mudar cores e tipografia, edite **`src/styles/_variables.scss`**.

Os módulos SCSS importam as variáveis/mixins com caminhos relativos, ex:

```scss
@use "../../styles/variables" as *;
@use "../../styles/mixins" as *;
```
