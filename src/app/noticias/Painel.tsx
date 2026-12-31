"use client";

import { ArrowUpRight, Search, ArrowDown, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Noticia, Assunto } from "@/lib/noticias/feeds";

const especiais = [
  {
    tema: "Copa do Mundo MTB",
    foto: "copa",
    oficial: "https://www.ucimtbworldseries.com/",
  },
  {
    tema: "Tour de France",
    foto: "tour",
    oficial: "https://www.letour.fr/en/",
  },
] as const;
const inicial = 12;

const data = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "short",
  year: "numeric",
});
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function Painel({
  noticias,
  dia,
}: {
  noticias: Noticia[];
  dia: string;
}) {
  const router = useRouter();
  // Uma aba mantida aberta também recebe a nova edição, sem consultar a cada minuto.
  useEffect(() => {
    const proxima = Date.parse(dia + "T09:00:00Z") + 86400000 + 60000;
    const verificar = () => {
      if (!document.hidden && Date.now() >= proxima) router.refresh();
    };
    const timer = window.setTimeout(
      verificar,
      Math.max(1000, proxima - Date.now()),
    );
    document.addEventListener("visibilitychange", verificar);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", verificar);
    };
  }, [dia, router]);
  const [tema, setTema] = useState<Assunto | "">("");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(inicial);
  const filtradas = noticias.filter(
    (n) =>
      (!tema || n.assuntos.includes(tema)) &&
      normalizar(n.titulo + " " + n.fonte).includes(normalizar(busca)),
  );
  function mostrar(novo: Assunto | "") {
    setTema(novo);
    setLimite(inicial);
    setBusca("");
  }
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
        {especiais.map(({ tema: t, foto, oficial }) => (
          <section
            key={t}
            className="relative isolate flex min-h-40 flex-col items-start justify-end overflow-hidden rounded-2xl bg-ink p-5 text-white sm:min-h-60 sm:p-7 lg:min-h-72"
          >
            <Image
              src={"/" + foto + ".webp"}
              alt=""
              fill
              sizes="(min-width: 640px) 46vw,92vw"
              preload
              className={
                "-z-20 object-cover " +
                (foto === "copa" ? "object-[50%_6%]" : "object-center")
              }
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-[#020b1d] via-[#020b1d]/40 to-transparent"
            />
            <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-[clamp(1.4rem,2.4vw,2.1rem)]">
              {t}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold sm:gap-5 sm:text-sm">
              {!!noticias.length && (
                <button
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2.5 text-ink hover:bg-blue-100"
                  onClick={() => {
                    mostrar(t);
                    document
                      .getElementById("manchetes")
                      ?.scrollIntoView({ block: "start" });
                  }}
                  aria-label={"Ver notícias de " + t}
                >
                  Ver notícias <ArrowDown size={15} />
                </button>
              )}
              <a
                className="inline-flex items-center gap-1 py-2 hover:underline"
                href={oficial}
                target="_blank"
                rel="noopener noreferrer"
              >
                Site oficial <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
        ))}
      </div>
      {!!noticias.length && (
        <section className="mt-8 scroll-mt-4" id="manchetes">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Últimas notícias
            </h2>
            <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 sm:w-80">
              <Search size={17} className="shrink-0 text-cobalt" />
              <input
                className="w-full min-w-0 py-2 text-base sm:text-sm"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setLimite(inicial);
                }}
                placeholder="Buscar por título ou fonte"
                aria-label="Buscar notícias"
                type="search"
              />
            </label>
          </div>
          <div
            role="group"
            aria-label="Filtrar notícias"
            className="mb-5 flex flex-wrap gap-1.5 sm:gap-2"
          >
            {(
              [
                "",
                "MTB",
                "Estrada",
                "Mercado",
                "Copa do Mundo MTB",
                "Tour de France",
              ] as const
            ).map((t) => (
              <button
                key={t}
                aria-pressed={tema === t}
                onClick={() => mostrar(t)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold hover:border-cobalt aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white sm:px-4 sm:text-sm"
              >
                {t || "Todas"}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="sr-only">
            {filtradas.length} notícias encontradas
          </p>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {filtradas.slice(0, limite).map((n) => (
              <article key={n.url}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-5 hover:bg-blue-50/50 focus-visible:-outline-offset-4 sm:px-7 lg:grid-cols-[10rem_minmax(0,1fr)_auto]"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-sm lg:flex-col">
                    <span className="font-extrabold text-cobalt">
                      {n.fonte}
                    </span>
                    <time
                      className="text-xs font-semibold text-slate-600"
                      dateTime={n.publicada}
                    >
                      {data.format(new Date(n.publicada))}
                    </time>
                  </div>
                  <h3 className="col-start-1 text-base leading-snug font-bold tracking-tight wrap-anywhere group-hover:text-cobalt sm:text-lg lg:col-start-2">
                    {n.titulo}
                  </h3>
                  <ArrowUpRight
                    size={20}
                    aria-hidden
                    className="col-start-2 row-span-2 row-start-1 text-slate-500 group-hover:text-cobalt lg:col-start-3 lg:row-span-1"
                  />
                </a>
              </article>
            ))}
            {!filtradas.length && (
              <div className="p-7 text-center">
                <p>Nenhuma notícia encontrada com esses filtros.</p>
                <button
                  onClick={() => mostrar("")}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-cobalt"
                >
                  <X size={15} />
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
          {filtradas.length > limite && (
            <button
              onClick={() => setLimite(limite + inicial)}
              className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-bold text-white hover:bg-cobalt"
            >
              Mais notícias <ArrowDown size={16} />
            </button>
          )}
        </section>
      )}
    </>
  );
}
