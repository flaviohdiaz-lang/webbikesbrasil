import type { Resumo } from "@/lib/supabase/anuncios";
import { formatBrazilianCurrency } from "@/lib/currency";
import { Bike, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Favorite from "./Favorite";

export default function AnuncioCard({
  anuncio: a,
  retorno,
}: {
  anuncio: Resumo;
  retorno?: string;
}) {
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md">
      <Link
        href={
          `/anuncios/${a.id}` +
          (retorno ? "?retorno=" + encodeURIComponent(retorno) : "")
        }
        className="flex h-full flex-col focus-visible:-outline-offset-4"
      >
        <div className="relative grid aspect-[1.45] place-items-center overflow-hidden bg-[#edf1fc]">
          {a.foto_url ? (
            <Image
              src={a.foto_url}
              alt={a.titulo}
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
              sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 300px"
            />
          ) : (
            <Bike size={68} strokeWidth={1.2} className="text-emerald-800/40" />
          )}
          <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-bold text-emerald-900">
            {a.subcategoria || a.categoria}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-lg leading-snug font-bold tracking-tight wrap-anywhere">
            {a.titulo}
          </h3>
          {a.specs && (
            <span className="mt-1 truncate text-sm font-medium text-slate-600">
              {[
                a.specs["Condição"],
                a.specs.Velocidades,
                a.specs.Curso,
                a.specs.Aro && "Aro " + a.specs.Aro,
                a.specs.Bateria,
                a.specs["Tamanho do quadro"] &&
                  "Quadro " + a.specs["Tamanho do quadro"],
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
          <p className="mt-auto pt-2 text-xl font-extrabold tracking-tight text-emerald-800">
            {formatBrazilianCurrency(Number(a.preco))}
          </p>
          <p className="mt-3 flex items-center gap-1 text-sm wrap-anywhere text-slate-600">
            <MapPin size={15} className="shrink-0" />
            {a.cidade}, {a.estado}
            {a.distanciaKm !== undefined &&
              ` · ${a.distanciaKm < 1 ? "< 1" : Math.round(a.distanciaKm)} km`}
          </p>
        </div>
      </Link>
      <div className="absolute top-3 right-3">
        <Favorite id={a.id} />
      </div>
    </article>
  );
}
