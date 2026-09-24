import { notFound } from "next/navigation";
import { projects, getProject } from "@/data/portfolio";
import ProjetoView from "./ProjetoView";

// Pré-gera uma página estática para cada projeto.
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Projeto não encontrado" };
  return {
    title: `${project.title.pt} — Projeto`,
    description: project.description.pt,
  };
}

export default async function ProjetoPage({ params }) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) notFound();

  return <ProjetoView project={project} />;
}
