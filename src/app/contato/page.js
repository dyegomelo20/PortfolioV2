import { profile } from "@/data/portfolio";
import ContatoView from "./ContatoView";

export const metadata = {
  title: `Contato — ${profile.name}`,
  description:
    "Fale comigo sobre projetos freelance, vagas full-stack e parcerias.",
};

export default function ContatoPage() {
  return <ContatoView />;
}
