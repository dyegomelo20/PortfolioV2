// Edite este arquivo para personalizar todo o seu portfólio.
// Campos de conteúdo têm { pt, en } para suportar troca de idioma.

export const profile = {
  name: "Dyego Melo",
  role: {
    pt: "Desenvolvedor Full Stack",
    en: "Full Stack Developer",
  },
  tagline: {
    pt: "Desenvolvedor full-stack focado em sistemas institucionais robustos — Laravel e PostgreSQL no back-end, React e Next.js no front-end.",
    en: "Full-stack developer focused on robust institutional systems — Laravel and PostgreSQL on the back-end, React and Next.js on the front-end.",
  },
  // Linha "Stack" do terminal animado na seção Sobre.
  stack: "Laravel · PostgreSQL · React",
  // Foto do Hero: coloque o arquivo em /public (ex.: /public/foto.jpg) e use
  // "/foto.jpg". Enquanto estiver vazio, o Hero mostra as iniciais.
  photo: "",
  email: "dyegomelo16@gmail.com",
  location: { pt: "Brasil", en: "Brazil" },
  resumeUrl: "/curriculo.pdf",
};

export const socials = [
  {
    id: 1,
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/dyego-melo-867a65382/",
    icon: "linkedin",
  },
  {
    id: 2,
    name: "GitHub",
    url: "https://github.com/dyegomelo20",
    icon: "github",
  },
  {
    id: 3,
    name: "Instagram",
    url: "https://www.instagram.com/_dyegomelo?igsh=cWljaXhtZHRpNmEz",
    icon: "instagram",
  },
];

// O rótulo (label) vem das traduções em src/i18n/translations.js (chave nav[key]).
export const navLinks = [
  { key: "inicio", href: "#inicio" },
  { key: "sobre", href: "#sobre" },
  { key: "projetos", href: "#projetos" },
  { key: "skills", href: "#skills" },
  { key: "formacao", href: "#formacao" },
  { key: "contato", href: "#contato" },
];

// "category" alimenta os filtros da seção: front | back | data | devops.
// Os rótulos dos filtros ficam nas traduções (skills.filters).
export const skills = [
  { name: "JavaScript", icon: "javascript", category: "front" },
  { name: "React", icon: "react", category: "front" },
  { name: "Next.js", icon: "next.js", category: "front" },
  { name: "TypeScript", icon: "typescript", category: "front" },
  { name: "SCSS / CSS", icon: "sass", category: "front" },
  { name: "Node.js", icon: "node.js", category: "back" },
  { name: "Laravel", icon: "laravel", category: "back" },
  { name: "PostgreSQL", icon: "postgresql", category: "data" },
  { name: "Docker", icon: "docker", category: "devops" },
  { name: "Git / GitHub", icon: "git", category: "devops" },
];

export const education = [
  {
    id: 1,
    level: { pt: "Ensino Médio", en: "High School" },
    course: { pt: "", en: "" },
    institution: "IFMA",
    detail: {
      pt: "Instituto Federal do Maranhão",
      en: "Instituto Federal do Maranhão",
    },
    status: "done",
  },
  {
    id: 2,
    level: { pt: "Graduação", en: "Bachelor's Degree" },
    course: {
      pt: "Análise e Desenvolvimento de Sistemas",
      en: "Systems Analysis and Development",
    },
    institution: "FACAM",
    detail: { pt: "", en: "" },
    status: "done",
  },
  {
    id: 3,
    level: { pt: "Pós-graduação", en: "Postgraduate" },
    course: { pt: "", en: "" },
    institution: "",
    detail: { pt: "Em busca de programa", en: "Looking for a program" },
    status: "plan",
  },
];

// Coloque as imagens em /public/projetos/ com o mesmo nome do campo "image".
export const projects = [
  {
    id: 6,
    slug: "loja-perfumaria",
    title: {
      pt: "Loja Online de Perfumaria",
      en: "Perfume Store",
    },
    description: {
      pt: "E-commerce completo de perfumes, cosméticos e acessórios: catálogo com busca e filtros, carrinho e fluxo de pagamento. O front-end é feito em Next.js com renderização no servidor e o back-end é uma API Laravel desacoplada, com autenticação por token (Sanctum) e PostgreSQL.",
      en: "A complete e-commerce for perfumes, cosmetics and accessories: a catalog with search and filters, cart and checkout flow. The front-end is built with Next.js using server-side rendering, and the back-end is a decoupled Laravel API with token authentication (Sanctum) and PostgreSQL.",
    },
    image: "loja-perfumaria.png",
    technologies: ["Next.js", "Laravel", "PostgreSQL", "SASS"],
    status: ["wip"],
    featured: true,
    github: "",
    deploy: "",
  },
  {
    id: 1,
    slug: "filmes-v2",
    title: {
      pt: "Sistema de Filmes (2ª Versão)",
      en: "Movie System (2nd Version)",
    },
    description: {
      pt: "Projeto focado no consumo de APIs para exibição de filmes, contendo duas versões: uma desenvolvida com HTML, CSS e JavaScript puro, e outra utilizando React. Possui listagem dinâmica, busca de filmes, exibição de detalhes e organização de componentes no React, demonstrando evolução de arquitetura e boas práticas no desenvolvimento frontend.",
      en: "A project focused on consuming APIs to display movies, with two versions: one built with plain HTML, CSS and JavaScript, and another using React. It features dynamic listing, movie search, detail views and component organization in React, showing the evolution of architecture and good front-end practices.",
    },
    image: "Filme.png",
    technologies: ["HTML5", "CSS3", "JavaScript", "React", "API REST"],
    status: ["done", "refactor"],
    featured: true,
    github: "https://github.com/dyegomelo20/MovieExplorerReact",
    deploy: "https://movie-explorer-react-five.vercel.app/",
  },
  {
    id: 2,
    slug: "facam",
    title: {
      pt: "Reformulação do Site FACAM",
      en: "FACAM Website Redesign",
    },
    description: {
      pt: "Projeto acadêmico com foco na melhoria da interface e experiência do usuário do site institucional da FACAM. Desenvolvido com HTML, CSS e JavaScript puro, baseado em análise crítica e feedbacks reais de usuários. O projeto apresenta uma nova proposta visual mais moderna, organizada e intuitiva.",
      en: "An academic project focused on improving the interface and user experience of FACAM's institutional website. Built with plain HTML, CSS and JavaScript, based on critical analysis and real user feedback. It presents a more modern, organized and intuitive visual proposal.",
    },
    image: "Facam.png",
    technologies: ["HTML5", "CSS3", "JavaScript"],
    status: ["done"],
    featured: false,
    github: "https://github.com/dyegomelo20/projeto_facam",
    deploy: "",
  },
  {
    id: 3,
    slug: "adivinhacao",
    title: {
      pt: "Jogo de Adivinhação",
      en: "Guessing Game",
    },
    description: {
      pt: "Aplicação interativa desenvolvida com JavaScript puro, onde o usuário deve adivinhar um número gerado aleatoriamente. O projeto possui sistema de tentativas, feedback em tempo real, tela inicial, tela de jogo e opção de reinício, trabalhando lógica de programação, manipulação de DOM e controle de estados.",
      en: "An interactive application built with plain JavaScript where the user must guess a randomly generated number. It has an attempts system, real-time feedback, a start screen, a game screen and a restart option, exercising programming logic, DOM manipulation and state control.",
    },
    image: "jogo-adivinhacao.png",
    technologies: ["HTML5", "CSS3", "JavaScript"],
    status: ["done"],
    featured: false,
    github: "https://github.com/dyegomelo20/jogo-da-adivinhacao",
    deploy: "https://dyegomelo20.github.io/jogo-da-adivinhacao/",
  },
  {
    id: 4,
    slug: "gestao-rotas",
    title: {
      pt: "Sistema de Gestão de Rotas (Projeto Ônibus)",
      en: "Route Management System (Bus Project)",
    },
    description: {
      pt: "Sistema em desenvolvimento para gerenciamento de frotas e rotas de ônibus, utilizando React no frontend e Node.js no backend. O projeto inclui funcionalidades como cadastro de veículos, controle de rotas, organização de dados e estrutura escalável com componentização. Focado em boas práticas de arquitetura, organização de código e separação de responsabilidades.",
      en: "A system under development for managing bus fleets and routes, using React on the front-end and Node.js on the back-end. It includes features such as vehicle registration, route control, data organization and a scalable, component-based structure. Focused on good architecture practices, clean code and separation of concerns.",
    },
    image: "gestão-rotas.png",
    technologies: ["React", "Supabase", "JavaScript", "SASS"],
    status: ["live"],
    featured: false,
    github: "",
    deploy: "https://gestao-rotas.vercel.app/",
  },
  {
    id: 5,
    slug: "filmes-v1",
    title: {
      pt: "Sistema de Filmes (1ª Versão)",
      en: "Movie System (1st Version)",
    },
    description: {
      pt: "Projeto focado no consumo de APIs para exibição de filmes, contendo duas versões: uma desenvolvida com HTML, CSS e JavaScript puro, e outra utilizando React. Possui listagem dinâmica, busca de filmes, exibição de detalhes e organização de componentes no React, demonstrando evolução de arquitetura e boas práticas no desenvolvimento frontend.",
      en: "A project focused on consuming APIs to display movies, with two versions: one built with plain HTML, CSS and JavaScript, and another using React. It features dynamic listing, movie search, detail views and component organization in React, showing the evolution of architecture and good front-end practices.",
    },
    image: "FilmePuro.png",
    technologies: ["HTML5", "CSS3", "JavaScript", "API REST"],
    status: ["done"],
    featured: false,
    github: "https://github.com/dyegomelo20/MovieExplorer",
    deploy: "https://dyegomelo20.github.io/MovieExplorer/",
  },
];

export function getProject(slug) {
  return projects.find((p) => p.slug === slug);
}
