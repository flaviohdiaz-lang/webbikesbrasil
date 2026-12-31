import Link from "next/link";
import { CalendarDays, RefreshCw } from "lucide-react";
import { atualizarNoticias } from "@/lib/noticias/atualizar";
import Painel from "./Painel";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Notícias de ciclismo — Web Bikes Brasil",
  description:
    "Acompanhe o Tour de France, a Copa do Mundo de MTB e as novidades de bikes e equipamentos.",
};

export default async function NoticiasPage() {
  const { dia, noticias, consulta, falhas } = await atualizarNoticias();
  const atualizada =
    consulta &&
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(consulta));
  return (
    <main className="wrap py-7 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">
            Notícias do ciclismo
          </h1>
          <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <RefreshCw size={14} className="shrink-0 text-cobalt" />
            {atualizada
              ? "Atualização diária · " + atualizada + " (Brasília)"
              : "Aguardando atualização"}
          </p>
        </div>
        <Link
          href="/eventos"
          className="inline-flex items-center gap-2 text-sm font-bold text-cobalt hover:underline"
        >
          <CalendarDays size={18} />
          Calendário de provas
        </Link>
      </div>
      {falhas.length > 0 && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-slate-300 bg-white px-5 py-4 text-sm"
        >
          {noticias.length
            ? "Algumas fontes estão indisponíveis. Exibimos as notícias das demais."
            : "Não foi possível carregar as notícias. Consulte os canais oficiais abaixo ou tente novamente mais tarde."}
        </p>
      )}
      <Painel noticias={noticias} dia={dia} />
      <p className="mt-6 text-xs text-slate-600">
        As matérias abrem nos sites de origem. Os títulos e as datas são das
        publicações. Imagens de capa ilustrativas.
      </p>
    </main>
  );
}
