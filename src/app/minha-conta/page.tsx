"use client";

import { useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import type { Resultados } from "@/lib/supabase/anuncios";
import Link from "next/link";
import Image from "next/image";
import { formatarPreco, formatarData } from "@/lib/categorias";
import { parseBrazilianCurrency } from "@/lib/currency";

export default function MinhaConta() {
  const { user, isLoaded } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const {
    data,
    error,
    isLoading: loading,
    mutate,
  } = useSWR<Resultados>(
    user ? ["/api/account/anuncios", user.id, pagina] : null,
    async () => {
      const response = await fetch("/api/account/anuncios?pagina=" + pagina);
      if (!response.ok) throw new Error("Falha ao buscar anúncios");
      return response.json();
    },
  );
  const anuncios = data?.anuncios ?? [];
  const [aviso, setAviso] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState<string | null>(null);
  const [mostrarExclusaoConta, setMostrarExclusaoConta] = useState(false);
  const [confirmacaoTexto, setConfirmacaoTexto] = useState("");
  const [excluindoConta, setExcluindoConta] = useState(false);
  const [erroExclusaoConta, setErroExclusaoConta] = useState<string | null>(
    null,
  );

  async function alterar(id: string, preco?: number) {
    if (
      preco === undefined &&
      !window.confirm("Excluir este anúncio e suas fotos?")
    )
      return;
    setExcluindo(id);
    setAviso("");
    try {
      const res = await fetch(
        "/api/anuncios/" + id,
        preco === undefined
          ? { method: "DELETE" }
          : {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ preco }),
            },
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setEditando(null);
      setAviso(
        result.warning ??
          (preco === undefined ? "Anúncio excluído." : "Preço atualizado."),
      );
      if (preco === undefined && pagina > 1 && anuncios.length === 1)
        setPagina(pagina - 1);
      else await mutate();
    } catch (err) {
      setAviso(err instanceof Error ? err.message : "Tente novamente.");
    } finally {
      setExcluindo(null);
    }
  }
  async function excluirConta() {
    if (confirmacaoTexto.trim().toUpperCase() !== "EXCLUIR") return;

    setExcluindoConta(true);
    setErroExclusaoConta(null);

    try {
      const resposta = await fetch("/api/account/delete", { method: "POST" });

      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => null);
        throw new Error(dados?.error ?? "Não foi possível excluir a conta.");
      }

      await signOut();
      router.push("/");
    } catch (erro) {
      setErroExclusaoConta(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir a conta.",
      );
      setExcluindoConta(false);
    }
  }

  if (!isLoaded) return <p className="wrap py-8">Carregando conta…</p>;

  if (!user) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">
          Entre para gerenciar seus anúncios.
        </p>
        <Link
          href="/sign-in?redirect_url=%2Fminha-conta"
          className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-green-800"
        >
          Entrar
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Minha conta</h1>
          <p className="text-sm text-gray-600 mt-1">
            {user.primaryEmailAddress?.emailAddress ?? user.fullName}
          </p>
        </div>
        <Link
          href="/anunciar"
          className="h-11 px-5 rounded-xl bg-emerald-800 text-white text-sm font-medium hover:bg-green-800 transition-colors flex items-center gap-2"
        >
          + Novo anúncio
        </Link>
      </div>

      <div className="mb-8 flex gap-6 border-b border-slate-200 pb-6 text-sm font-bold text-emerald-800">
        <button onClick={() => openUserProfile()}>Editar perfil</button>
        <Link href="/favoritos">Favoritos</Link>
        <Link href="/sign-out">Sair</Link>
      </div>
      {error && (
        <p role="alert">
          Não foi possível carregar os anúncios.{" "}
          <button className="underline" onClick={() => mutate()}>
            Tentar novamente
          </button>
        </p>
      )}
      {aviso && (
        <p className="mb-4 rounded-xl bg-white p-4" role="status">
          {aviso}
        </p>
      )}
      <h2 className="text-lg font-medium text-gray-800 mb-4">
        Meus anúncios {data && `(${data.total})`}
      </h2>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse"
            >
              <div className="flex gap-4">
                <div className="w-24 h-24 bg-gray-100 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="h-4 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && anuncios.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-600 mb-4">
            Você ainda não tem nenhum anúncio.
          </p>
          <Link
            href="/anunciar"
            className="bg-green-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-green-800"
          >
            Criar primeiro anúncio
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {anuncios.map((anuncio) => (
          <div
            key={anuncio.id}
            className="bg-white rounded-2xl border border-gray-100 p-3 flex gap-2 sm:gap-4 items-center hover:border-gray-200 transition-colors"
          >
            <div className="relative w-14 sm:w-24 h-24 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
              {anuncio.foto_url ? (
                <Image
                  src={anuncio.foto_url}
                  alt={anuncio.titulo}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-200">
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-green-700 font-medium uppercase tracking-wide">
                {anuncio.categoria}
                {anuncio.subcategoria ? " · " + anuncio.subcategoria : ""}
              </p>
              <h3 className="font-medium text-gray-900 truncate mt-0.5">
                {anuncio.titulo}
              </h3>
              <p className="text-lg font-semibold text-gray-900">
                {formatarPreco(anuncio.preco)}
              </p>
              {editando === anuncio.id && (
                <form
                  className="my-2 flex flex-wrap gap-2 text-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const digitado = String(
                      new FormData(e.currentTarget).get("preco") ?? "",
                    ).trim();
                    if (
                      !/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(
                        digitado,
                      )
                    ) {
                      setAviso("Digite o preço em reais, como 2.500,00.");
                      return;
                    }
                    alterar(anuncio.id, parseBrazilianCurrency(digitado));
                  }}
                >
                  <input
                    className="w-full max-w-40 rounded-md border border-gray-300 p-2"
                    type="text"
                    inputMode="decimal"
                    required
                    aria-label="Novo preço"
                    name="preco"
                    placeholder="Ex. 2.500,00"
                    defaultValue={anuncio.preco.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  />
                  <button
                    disabled={!!excluindo}
                    className="font-bold text-emerald-800"
                  >
                    Salvar
                  </button>
                </form>
              )}
              <p className="text-xs text-gray-600">
                {anuncio.cidade}, {anuncio.estado} ·{" "}
                {formatarData(anuncio.created_at)}
              </p>
            </div>

            <div className="flex flex-col gap-2 flex-shrink-0">
              <Link
                href={"/anuncios/" + anuncio.id}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-center"
              >
                Ver
              </Link>
              <button
                className="rounded-lg border border-gray-200 px-2 py-1.5 text-xs"
                onClick={() =>
                  setEditando(editando === anuncio.id ? null : anuncio.id)
                }
              >
                {editando === anuncio.id ? "Cancelar" : "Editar preço"}
              </button>
              <button
                onClick={() => alterar(anuncio.id)}
                disabled={!!excluindo}
                className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 disabled:opacity-40"
              >
                {excluindo === anuncio.id ? "..." : "Excluir"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {data && data.paginas > 1 && (
        <nav className="mt-6 flex justify-center gap-4 text-sm">
          <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
            Anterior
          </button>
          {pagina} / {data.paginas}
          <button
            disabled={pagina >= data.paginas}
            onClick={() => setPagina(pagina + 1)}
          >
            Próxima
          </button>
        </nav>
      )}
      <div className="mt-12 rounded-2xl border border-red-100 bg-red-50/40 p-6">
        <h2 className="text-sm font-semibold text-red-700">
          Excluir minha conta
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Isso vai apagar permanentemente sua conta, seus anúncios e suas fotos
          do Web Bikes Brasil. Essa ação não pode ser desfeita.
        </p>

        {!mostrarExclusaoConta && (
          <button
            onClick={() => setMostrarExclusaoConta(true)}
            className="mt-4 text-sm px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-100"
          >
            Quero excluir minha conta
          </button>
        )}

        {mostrarExclusaoConta && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-gray-700">
              Para confirmar, digite <strong>EXCLUIR</strong> no campo abaixo:
            </p>
            <input
              type="text"
              value={confirmacaoTexto}
              onChange={(e) => setConfirmacaoTexto(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder="EXCLUIR"
              disabled={excluindoConta}
            />

            {erroExclusaoConta && (
              <p className="text-sm text-red-600">{erroExclusaoConta}</p>
            )}

            <div className="flex gap-2">
              <button
                onClick={excluirConta}
                disabled={
                  confirmacaoTexto.trim().toUpperCase() !== "EXCLUIR" ||
                  excluindoConta
                }
                className="text-sm px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-40"
              >
                {excluindoConta
                  ? "Excluindo..."
                  : "Excluir conta definitivamente"}
              </button>
              <button
                onClick={() => {
                  setMostrarExclusaoConta(false);
                  setConfirmacaoTexto("");
                  setErroExclusaoConta(null);
                }}
                disabled={excluindoConta}
                className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
