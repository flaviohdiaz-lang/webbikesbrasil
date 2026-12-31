"use client";
import { useFavorites } from "@/components/Favorite";
import { useAnuncios } from "@/hooks/useAnuncios";
import AnuncioCard from "@/components/AnuncioCard";
import { specLabels } from "@/lib/specs";
import { formatBrazilianCurrency } from "@/lib/currency";
import Link from "next/link";
import { useState } from "react";

export default function Favoritos() {
  const ids = useFavorites();
  const [selected, setSelected] = useState<string[]>([]);
  const { data, error, isLoading } = useAnuncios(
    ids.length ? "ids=" + encodeURIComponent(ids.join(",")) : null,
  );
  const items = data?.anuncios ?? [];
  const compare = items.filter((item) => selected.includes(item.id));
  const rows = specLabels.filter((label) =>
    compare.some((a) => a.specs?.[label]),
  );
  return (
    <main className="wrap py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Favoritos</h1>
      <p className="mt-2 mb-8 text-slate-600">
        Salvos neste navegador. Selecione dois ou três anúncios para comparar.
      </p>
      {compare.length >= 2 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-extrabold">Comparar anúncios</h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Comparação dos anúncios selecionados
              </caption>
              <thead className="bg-emerald-950 text-white">
                <tr>
                  <th scope="col" className="p-4">
                    Anúncio
                  </th>
                  {compare.map((a) => (
                    <th
                      scope="col"
                      className="min-w-40 p-4 wrap-anywhere"
                      key={a.id}
                    >
                      <Link href={"/anuncios/" + a.id} className="underline">
                        {a.titulo}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {["Preço", "Localização", "Modalidade", ...rows].map(
                  (label) => (
                    <tr
                      key={label}
                      className="border-b border-slate-100 last:border-none"
                    >
                      <th
                        className="sticky left-0 max-w-36 bg-slate-50 p-4"
                        scope="row"
                      >
                        {label}
                      </th>
                      {compare.map((a) => (
                        <td key={a.id} className="max-w-64 p-4 wrap-anywhere">
                          {label === "Preço"
                            ? formatBrazilianCurrency(Number(a.preco))
                            : label === "Localização"
                              ? a.cidade + ", " + a.estado
                              : label === "Modalidade"
                                ? a.subcategoria || a.categoria
                                : a.specs?.[label] || "Não informado"}
                        </td>
                      ))}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Dados informados pelos vendedores.
          </p>
        </section>
      )}
      {error ? (
        <p role="alert">Não foi possível buscar seus favoritos.</p>
      ) : isLoading ? (
        <p>Carregando…</p>
      ) : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((a) => (
            <div className="flex min-w-0 flex-col gap-2" key={a.id}>
              <label className="flex cursor-pointer items-center gap-2 py-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="size-5 accent-blue-700"
                  checked={selected.includes(a.id)}
                  disabled={!selected.includes(a.id) && compare.length === 3}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, a.id]
                        : selected.filter((x) => x !== a.id),
                    )
                  }
                />
                Comparar<span className="sr-only">{a.titulo}</span>
              </label>
              <AnuncioCard anuncio={a} />
            </div>
          ))}
        </div>
      ) : (
        <p>
          Você ainda não tem favoritos disponíveis.{" "}
          <Link className="font-bold underline" href="/anuncios">
            Explorar anúncios
          </Link>
        </p>
      )}
      {!error && data && data.total < ids.length && (
        <button
          className="mt-6 underline"
          onClick={() => {
            localStorage.setItem(
              "webbikes:favoritos",
              data.anuncios.map((a) => a.id).join(","),
            );
            window.dispatchEvent(new Event("webbikes:favoritos"));
          }}
        >
          Remover favoritos indisponíveis
        </button>
      )}
    </main>
  );
}
