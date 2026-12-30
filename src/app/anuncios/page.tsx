"use client";

import { partBrands } from "@/data/pecas";
import { highlights } from "@/data/bikes";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, SearchX, X } from "lucide-react";
import FiltrosBusca from "@/components/FiltrosBusca";
import AnuncioCard from "@/components/AnuncioCard";
import { useAnuncios } from "@/hooks/useAnuncios";
import { formatBrazilianCurrency } from "@/lib/currency";

const filtros = [
  "busca",
  "categoria",
  "subcategoria",
  "estado",
  "cidade",
  "precoMin",
  "precoMax",
  "local",
];

function etiqueta(chave: string, valor: string) {
  if (chave === "precoMin")
    return "De " + formatBrazilianCurrency(Number(valor));
  if (chave === "precoMax")
    return "Até " + formatBrazilianCurrency(Number(valor));
  if (chave === "local") return "Perto de " + valor;
  return valor;
}

function Carregando() {
  return (
    <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <span className="sr-only">Buscando anúncios…</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
      ))}
    </div>
  );
}

function Resultados() {
  const params = useSearchParams();
  const router = useRouter();
  const pecas = params.get("categoria") === "Peças";
  const eventos = params.get("categoria") === "Eventos";
  const query = params.toString();
  const { data, error, isLoading, mutate } = useAnuncios(query);
  const ativos = filtros.filter((chave) => params.get(chave));
  const origem = params.has("origemLat") && params.has("origemLng");

  function destino(chave: string, valor?: string) {
    const next = new URLSearchParams(query);
    next.delete("pagina");
    if (valor) next.set(chave, valor);
    else {
      next.delete(chave);
      if (chave === "categoria") next.delete("subcategoria");
      if (chave === "local") {
        next.delete("origemLat");
        next.delete("origemLng");
        if (next.get("ordenar") === "distancia") next.delete("ordenar");
      }
    }
    return next.size ? "/anuncios?" + next : "/anuncios";
  }

  return (
    <main className="wrap py-7 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {eventos
            ? "Eventos da comunidade"
            : pecas
              ? "Anúncios de peças"
              : "Anúncios"}
        </h1>
        <nav
          aria-label="Buscar por marca"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-emerald-800"
        >
          {!eventos &&
            (pecas
              ? partBrands.slice(0, 4)
              : highlights.map(({ brand }) => brand)
            ).map((marca) => (
              <Link
                key={marca}
                className="hover:underline"
                href={destino("busca", marca)}
              >
                {marca}
              </Link>
            ))}
          <Link
            className="text-cobalt underline"
            href={pecas ? "/pecas" : eventos ? "/eventos" : "/marcas"}
          >
            {pecas
              ? "Guia de peças"
              : eventos
                ? "Calendário de provas"
                : "Todas as marcas"}
          </Link>
        </nav>
      </div>
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7">
        <FiltrosBusca key={query} />
        <section aria-label="Resultados" className="min-w-0">
          {!!ativos.length && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {ativos.map((chave) => {
                const texto = etiqueta(chave, params.get(chave)!);
                return (
                  <Link
                    key={chave}
                    scroll={false}
                    href={destino(chave)}
                    aria-label={"Remover filtro " + texto}
                    className="flex max-w-full items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-200"
                  >
                    <span className="truncate">{texto}</span>
                    <X size={14} className="shrink-0" />
                  </Link>
                );
              })}
              <Link
                href="/anuncios"
                className="px-2 py-2 text-sm font-semibold underline underline-offset-4"
              >
                Limpar tudo
              </Link>
            </div>
          )}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p
              aria-live="polite"
              className="text-sm font-semibold text-slate-600"
            >
              {isLoading
                ? "Buscando…"
                : data
                  ? data.total === 1
                    ? "1 anúncio"
                    : data.total + " anúncios"
                  : ""}
            </p>
            <select
              aria-label="Ordenar anúncios"
              value={params.get("ordenar") || "recentes"}
              onChange={(e) =>
                router.push(
                  destino(
                    "ordenar",
                    e.target.value === "recentes" ? undefined : e.target.value,
                  ),
                  { scroll: false },
                )
              }
              className="h-11 rounded-lg border border-slate-200 bg-white px-2 text-sm font-bold"
            >
              {origem && <option value="distancia">Mais próximos</option>}
              <option value="recentes">Mais recentes</option>
              <option value="menor_preco">Menor preço</option>
              <option value="maior_preco">Maior preço</option>
            </select>
          </div>
          {data?.parcial && (
            <p className="mb-4 text-sm text-slate-600">
              Distâncias calculadas para os {data.total} anúncios mais recentes.
              Refine os filtros para ver outros resultados.
            </p>
          )}
          {error ? (
            <div className="rounded-xl bg-white p-8" role="alert">
              Não foi possível carregar os anúncios.{" "}
              <button className="font-bold underline" onClick={() => mutate()}>
                Tentar novamente
              </button>
            </div>
          ) : !data ? (
            <Carregando />
          ) : data.anuncios.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.anuncios.map((anuncio) => (
                <AnuncioCard
                  key={anuncio.id}
                  anuncio={anuncio}
                  retorno={query}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
              <SearchX className="text-emerald-800" size={34} />
              <h2 className="text-xl font-extrabold">
                {ativos.length
                  ? "Nenhum anúncio encontrado"
                  : "Nenhum anúncio nesta página"}
              </h2>
              {ativos.length || data.pagina > 1 ? (
                <Link
                  href="/anuncios"
                  className="font-bold text-emerald-800 underline"
                >
                  Ver todos os anúncios
                </Link>
              ) : (
                <Link
                  href="/anunciar"
                  className="font-bold text-emerald-800 underline"
                >
                  Publicar o primeiro anúncio
                </Link>
              )}
            </div>
          )}
          {!!data && data.paginas > 1 && data.pagina <= data.paginas && (
            <nav
              aria-label="Paginação"
              className="mt-8 flex items-center justify-center gap-4 text-sm font-bold"
            >
              {data.pagina > 1 && (
                <Link
                  className="flex items-center gap-1 py-3"
                  href={destino("pagina", String(data.pagina - 1))}
                >
                  <ArrowLeft size={16} />
                  Anterior
                </Link>
              )}
              <span className="text-slate-600">
                {data.pagina} de {data.paginas}
              </span>
              {data.pagina < data.paginas && (
                <Link
                  className="flex items-center gap-1 py-3"
                  href={destino("pagina", String(data.pagina + 1))}
                >
                  Próxima
                  <ArrowRight size={16} />
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AnunciosPage() {
  return (
    <Suspense
      fallback={
        <main className="wrap py-10">
          <Carregando />
        </main>
      }
    >
      <Resultados />
    </Suspense>
  );
}
