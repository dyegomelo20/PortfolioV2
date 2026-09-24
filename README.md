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
