import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { categoriasPecas, partBrands, referencias } from "@/data/pecas";
import AnuncioCard from "@/components/AnuncioCard";
import { fetchAnuncios } from "@/lib/supabase/anuncios";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Peças e componentes — Web Bikes Brasil",
  description:
    "Encontre grupos SRAM e Shimano, suspensões, rodas, freios e outros componentes para sua bicicleta.",
};

function buscar(busca?: string, subcategoria?: string) {
  const query = new URLSearchParams({ categoria: "Peças" });
  if (busca) query.set("busca", busca);
  if (subcategoria) query.set("subcategoria", subcategoria);
  return "/anuncios?" + query;
}

export default async function Pecas() {
  const recentes = await fetchAnuncios(
    new URLSearchParams({ categoria: "Peças" }),
    4,
  ).catch(() => null);
  return (
    <main className="wrap py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">
            Peças e componentes
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Busque pelo modelo, código da peça ou marca.
          </p>
        </div>
        <form
          action="/anuncios"
          role="search"
          className="flex w-full items-center gap-3 rounded-xl border border-slate-300 bg-white p-1.5 pl-4 sm:max-w-md"
        >
          <input type="hidden" name="categoria" value="Peças" />
          <Search size={19} className="shrink-0 text-cobalt" />
          <input
            type="search"
            name="busca"
            placeholder="Ex. Shimano XTR"
            aria-label="Buscar peças"
            list="marcas-pecas"
            className="h-10 min-w-0 flex-1"
            maxLength={100}
          />
          <datalist id="marcas-pecas">
            {partBrands.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
          <button className="rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">
            Buscar
          </button>
        </form>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {categoriasPecas.map(({ nome, imagem, tipos }) => (
          <section
            key={nome}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <Link
              href={buscar(undefined, tipos[0])}
              className="group relative isolate flex aspect-[1.55] items-end bg-ink p-3 text-white sm:aspect-[1.72] sm:p-5"
            >
              <Image
                fill
                src={"/" + imagem + ".webp"}
                alt=""
                sizes="(min-width:1024px) 290px,46vw"
                className="-z-20 object-cover transition group-hover:scale-105"
              />
              <div
                className="absolute inset-0 -z-10 bg-linear-to-t from-black/95 to-black/0"
                aria-hidden
              />
              <h2 className="text-base leading-tight font-extrabold tracking-tight sm:text-xl">
                {nome}
              </h2>
            </Link>
            <nav
              aria-label={nome}
              className="divide-y divide-slate-100 px-3 sm:px-5"
            >
              {tipos.map((t) => (
                <Link
                  key={t}
                  href={buscar(undefined, t)}
                  className="flex min-h-11 items-center justify-between gap-1 py-2 text-xs font-bold wrap-anywhere hover:text-cobalt sm:text-sm"
                >
                  {t.replace("/", " / ")}{" "}
                  <ArrowRight size={15} className="shrink-0 text-cobalt" />
                </Link>
              ))}
            </nav>
          </section>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Fabricantes de peças" className="flex flex-wrap gap-2">
          {partBrands.slice(0, 7).map((m) => (
            <Link
              key={m}
              href={buscar(m)}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold hover:border-cobalt hover:text-cobalt"
            >
              {m}
            </Link>
          ))}
        </nav>
        <Link
          href={buscar()}
          className="flex items-center gap-2 text-sm font-extrabold text-cobalt hover:underline"
        >
          Ver todas as peças <ArrowRight size={17} />
        </Link>
      </div>
      {!!recentes?.anuncios.length && (
        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-extrabold tracking-tight">
            Peças anunciadas recentemente
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentes.anuncios.map((a) => (
              <AnuncioCard
                key={a.id}
                anuncio={a}
                retorno={new URLSearchParams({ categoria: "Peças" }).toString()}
              />
            ))}
          </div>
        </section>
      )}
      <div className="mt-10 mb-5">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Guia de alta performance
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Consulte a ficha do fabricante pelo nome da peça e procure anúncios da
          linha na lupa.
        </p>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2">
        {referencias.map(({ titulo, linhas }) => (
          <section
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            key={titulo}
          >
            <h3 className="bg-ink px-5 py-4 text-lg font-extrabold tracking-tight text-white">
              {titulo}
            </h3>
            <div className="divide-y divide-slate-100 px-5">
              {linhas.map(({ nome, busca, dica, url }) => (
                <div
                  key={nome}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold hover:text-cobalt hover:underline"
                    >
                      {nome}{" "}
                      <ArrowUpRight
                        size={16}
                        className="inline align-[-.1em] text-slate-500"
                      />
                    </a>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {dica}
                    </p>
                  </div>
                  <Link
                    href={buscar(busca)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-cobalt hover:bg-cobalt hover:text-white"
                    aria-label={"Buscar " + busca}
                    title={"Buscar " + busca}
                  >
                    <Search size={18} />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-600">
        Imagens ilustrativas. Confirme o código, as medidas e os itens incluídos
        com o vendedor.
      </p>
    </main>
  );
}
