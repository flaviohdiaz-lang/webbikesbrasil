import Hero from "@/components/Hero";
import AnuncioCard from "@/components/AnuncioCard";
import { fetchAnuncios } from "@/lib/supabase/anuncios";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

const modalities = [
  { name: "E-bikes", image: "eletricas", categoria: "Bicicletas Elétricas" },
  {
    name: "Mountain bike",
    image: "mtb",
    categoria: "Bicicletas",
    subcategoria: "Mountain Bike (MTB)",
  },
  {
    name: "Speed",
    image: "speed",
    categoria: "Bicicletas",
    subcategoria: "Speed/Road",
  },
  {
    name: "Gravel",
    image: "gravel",
    categoria: "Bicicletas",
    subcategoria: "Gravel",
  },
];

function Modalities() {
  return (
    <section className="wrap pt-8 sm:pt-10">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-[clamp(1.32rem,3vw,1.8rem)] font-extrabold tracking-[-.04em]">
          Explore por modalidade
        </h2>
        <Link
          href="/anuncios"
          className="hidden items-center gap-1.5 text-sm font-bold text-cobalt hover:underline sm:flex"
        >
          Todas as categorias <ArrowRight size={18} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {modalities.map(({ name, image, categoria, subcategoria }) => (
          <Link
            key={image}
            href={{
              pathname: "/anuncios",
              query: subcategoria ? { categoria, subcategoria } : { categoria },
            }}
            className="group relative isolate flex aspect-[1.15] items-end justify-between gap-1 overflow-hidden rounded-2xl bg-ink p-3 text-white sm:aspect-[1.55] sm:p-5"
          >
            <Image
              src={"/" + image + ".webp"}
              alt=""
              fill
              sizes="(max-width: 1023px) 46vw, 285px"
              className="-z-20 object-cover transition duration-500 group-hover:scale-105"
            />
            <span
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/5 to-transparent"
            />
            <span className="text-base leading-tight font-extrabold tracking-tight sm:text-xl">
              {name}
            </span>
            <ArrowUpRight
              size={21}
              aria-hidden
              className="shrink-0 transition group-hover:text-[#a8c5ff]"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const result = await fetchAnuncios(undefined, 8).catch((error) => {
    console.error("[Home]", error);
    return null;
  });
  return (
    <main>
      <Hero />
      <Modalities />
      <section className="wrap py-8 sm:py-11">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-[clamp(1.32rem,3vw,1.8rem)] font-extrabold tracking-[-.04em]">
            Anúncios recentes
          </h2>
          <Link
            className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-cobalt hover:underline"
            href="/anuncios"
          >
            Ver todos <ArrowRight size={18} />
          </Link>
        </div>
        {!result ? (
          <p role="alert">
            Não foi possível carregar os anúncios.{" "}
            <Link href="/anuncios" className="underline">
              Tentar novamente
            </Link>
          </p>
        ) : result.anuncios.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {result.anuncios.map((a) => (
              <AnuncioCard key={a.id} anuncio={a} />
            ))}
          </div>
        ) : (
          <p>Nenhum anúncio publicado ainda.</p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-ink p-7 text-white sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Vai vender sua bike?
            </h2>
            <p className="mt-1 text-blue-50">
              Adicione fotos, escolha o preço e receba contatos pelo WhatsApp.
            </p>
          </div>
          <Link
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-extrabold text-ink hover:bg-blue-100"
            href="/anunciar"
          >
            <Plus size={18} />
            Criar anúncio
          </Link>
        </div>
      </section>
    </main>
  );
}
