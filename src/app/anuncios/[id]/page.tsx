import { readSpecs } from "@/lib/specs";
import { cache } from "react";
import { ArrowLeft, MapPin, ShieldCheck } from "lucide-react";
import AnuncioGallery from "@/components/AnuncioGallery";
import AnuncioWhatsAppButton from "@/components/AnuncioWhatsAppButton";
import Favorite from "@/components/Favorite";
import { formatBrazilianCurrency } from "@/lib/currency";
import { fetchAnuncioById, getAnuncioPhotos } from "@/lib/supabase/anuncios";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
const carregar = cache(fetchAnuncioById);

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ retorno?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const anuncio = await carregar(id).catch(() => null);
  if (!anuncio) return { title: "Anúncio — Web Bikes Brasil" };
  return {
    title: anuncio.titulo + " — Web Bikes Brasil",
    description: anuncio.descricao.slice(0, 160),
    openGraph: { images: getAnuncioPhotos(anuncio).slice(0, 1) },
  };
}

export default async function AnuncioDetailPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const { retorno } = await searchParams;
  const voltar =
    typeof retorno === "string" && retorno
      ? "/anuncios?" + new URLSearchParams(retorno)
      : "/anuncios";
  const anuncio = await carregar(id).catch(() => undefined);
  if (anuncio === undefined) {
    return (
      <main className="wrap py-14">
        <h1 className="mb-3 text-2xl font-bold">
          Não foi possível carregar este anúncio.
        </h1>
        <Link className="underline" href={voltar}>
          Voltar aos anúncios
        </Link>
      </main>
    );
  }
  if (!anuncio) notFound();
  const { specs, description } = readSpecs(anuncio.descricao);
  const categoria = new URLSearchParams({ categoria: anuncio.categoria });
  const data = new Date(anuncio.created_at).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
  return (
    <main className="wrap pt-6 pb-16">
      <Link
        className="mb-6 inline-flex items-center gap-2 py-2 text-sm font-bold text-emerald-800 hover:underline"
        href={voltar}
      >
        <ArrowLeft size={17} />
        Voltar aos anúncios
      </Link>
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-x-9">
        <AnuncioGallery
          photos={getAnuncioPhotos(anuncio)}
          title={anuncio.titulo}
        />
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 wrap-anywhere lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-8">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={"/anuncios?" + categoria}
              className="text-sm font-bold text-emerald-800 hover:underline"
            >
              {anuncio.categoria}
              {anuncio.subcategoria && " · " + anuncio.subcategoria}
            </Link>
            <Favorite id={anuncio.id} />
          </div>
          <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {anuncio.titulo}
          </h1>
          <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-slate-600">
            <MapPin size={16} />
            {anuncio.cidade}, {anuncio.estado}
          </p>
          <p className="mt-6 border-t border-slate-200 pt-6 text-3xl font-extrabold tracking-tight text-emerald-900 sm:text-4xl">
            {formatBrazilianCurrency(Number(anuncio.preco))}
          </p>
          <p className="mt-2 mb-6 text-sm text-slate-600">
            Publicado em <time dateTime={anuncio.created_at}>{data}</time>
          </p>
          {anuncio.whatsapp ? (
            <AnuncioWhatsAppButton
              whatsapp={anuncio.whatsapp}
              titulo={anuncio.titulo}
              id={id}
            />
          ) : (
            <p>Contato indisponível.</p>
          )}
          <p className="mt-6 flex gap-2 text-sm leading-relaxed text-slate-600">
            <ShieldCheck size={20} className="shrink-0 text-emerald-700" />
            Confira o produto e os dados do vendedor antes de pagar. Evite
            transferir valores antecipados.
          </p>
        </section>
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 lg:p-8">
          <h2 className="text-xl font-extrabold tracking-tight">
            Descrição do anúncio
          </h2>
          <p className="mt-4 leading-relaxed whitespace-pre-wrap wrap-anywhere text-slate-700">
            {description}
          </p>
          {Object.keys(specs).length > 0 && (
            <>
              <h2 className="mt-8 text-xl font-extrabold tracking-tight">
                Ficha técnica
              </h2>
              <p className="my-3 text-sm text-slate-500">
                Informações fornecidas pelo vendedor.
              </p>
              <dl className="divide-y divide-slate-100">
                {Object.entries(specs).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-[42%_1fr] gap-4 py-3 text-sm wrap-anywhere"
                  >
                    <dt className="font-medium text-slate-600">{key}</dt>
                    <dd className="font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
