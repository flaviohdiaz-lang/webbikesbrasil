import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { agenda } from "@/data/agenda";
import { proximasProvas } from "@/lib/agenda";
import Agenda from "./Agenda";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Eventos de MTB, Speed e Gravel — Web Bikes Brasil",
  description:
    "Próximas provas de ciclismo no Brasil. Consulte datas, cidades e inscrições nos sites dos organizadores.",
};

export default function EventosPage() {
  const provas = proximasProvas(agenda);
  return (
    <main className="wrap py-5 sm:py-9">
      <section className="relative isolate overflow-hidden rounded-2xl bg-ink px-6 py-9 text-white sm:px-10 sm:py-11">
        <Image
          src="/speed.webp"
          alt=""
          fill
          preload
          sizes="(max-width: 767px) 100vw, 680px"
          className="-z-20 object-cover object-top opacity-55 sm:left-auto! sm:w-[56%]! sm:opacity-100"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/80 to-ink/20 sm:via-ink sm:via-45% sm:to-transparent sm:to-81%"
        />
        <p className="flex items-center gap-3 text-xs font-bold tracking-widest text-blue-100 uppercase">
          <span className="h-1 w-7 -skew-x-30 bg-signal" />
          Eventos no Brasil
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-[-.045em] sm:text-5xl">
          Calendário de provas<span className="text-signal">.</span>
        </h1>
        <p className="mt-3 max-w-sm text-sm text-slate-100 sm:text-base">
          Encontre seu próximo desafio no asfalto ou na trilha e salve a data na
          sua agenda.
        </p>
      </section>
      <Agenda provas={provas} />
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-blue-50 px-6 py-5">
        <h2 className="text-lg font-extrabold">Eventos da comunidade</h2>
        <Link
          href="/anuncios?categoria=Eventos"
          className="flex items-center gap-2 text-sm font-bold text-cobalt hover:underline"
        >
          Ver anúncios de eventos <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}
