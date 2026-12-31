import { bikeBrands, featuredBikes } from "@/data/bikes";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const metadata = { title: "Marcas de bicicletas — Web Bikes Brasil" };

export default function Marcas() {
  return (
    <main className="wrap py-10">
      <h1 className="text-4xl font-extrabold tracking-tight">
        Marcas de bicicletas
      </h1>
      <p className="mt-3 text-slate-600">
        Explore {featuredBikes.length} modelos de referência em e-MTB,
        cross-country e estrada.
      </p>
      <div className="my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featuredBikes.map(({ brand, model, type, source }) => (
          <article
            key={brand}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="relative aspect-[1.8] bg-ink">
              <Image
                src={"/" + brand.toLowerCase().replaceAll(" ", "-") + ".webp"}
                fill
                alt={"Ilustração de " + brand}
                className="object-cover object-right"
                sizes="(min-width:1024px) 290px, (min-width:640px) 46vw, 92vw"
              />
            </div>
            <div className="flex grow flex-col items-start p-5">
              <p className="text-xs font-bold tracking-widest text-cobalt">
                {type}
              </p>
              <h2 className="my-1 text-xl font-extrabold">{brand}</h2>
              <a
                className="mb-5 inline-flex items-center gap-1 text-sm text-slate-600 hover:underline"
                href={source}
                rel="noopener noreferrer"
                target="_blank"
              >
                {model}
                <ArrowUpRight size={15} />
              </a>
              <Link
                href={{ pathname: "/anuncios", query: { busca: brand } }}
                className="mt-auto flex w-full items-center justify-between border-t border-slate-200 pt-4 text-sm font-bold text-cobalt"
              >
                Buscar {brand}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p className="text-sm text-slate-500">
        Imagens ilustrativas. Consulte a ficha do fabricante pelo nome do
        modelo. A disponibilidade depende dos anúncios publicados.
      </p>
      <h2 className="mt-10 mb-5 text-2xl font-extrabold tracking-tight">
        Todas as marcas
      </h2>
      <nav
        aria-label="Todas as marcas"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
      >
        {[...bikeBrands]
          .sort((a, b) => a.localeCompare(b, "pt-BR"))
          .map((brand) => (
            <Link
              key={brand}
              href={{ pathname: "/anuncios", query: { busca: brand } }}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold hover:border-cobalt hover:text-cobalt"
            >
              {brand}
              <ArrowRight size={16} />
            </Link>
          ))}
      </nav>
    </main>
  );
}
