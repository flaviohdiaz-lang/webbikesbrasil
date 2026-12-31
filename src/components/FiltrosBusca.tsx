"use client";

import { partBrands } from "@/data/pecas";
import { bikeBrands } from "@/data/bikes";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LocateFixed,
  Search,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import {
  brazilianStates,
  listingTypes,
  listingSubcategories,
} from "@/data/listing-form";
import { parseBrazilianCurrency } from "@/lib/currency";
import { geocodificarEndereco, type Coordenadas } from "@/lib/geocoding";

const campo =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 h-11 text-base font-medium text-slate-900 focus:border-emerald-700 disabled:bg-slate-100 lg:text-sm";
const rotulo = "block text-sm font-bold space-y-2";

function formatPrice(value: string | null) {
  if (!value || !Number.isFinite(Number(value))) return "";
  return Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function gps(): Promise<Coordenadas> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      reject,
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}

export default function FiltrosBusca() {
  const params = useSearchParams();
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [categoria, setCategoria] = useState(params.get("categoria") || "");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const ativo = useRef(true);
  useEffect(() => {
    ativo.current = true;
    return () => {
      ativo.current = false;
    };
  }, []);
  const tipo = listingTypes.find((item) => item === categoria);
  const subcategorias = tipo ? listingSubcategories[tipo] : [];
  const temOrigem = params.has("origemLat") && params.has("origemLng");

  async function aplicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado) return;
    const usarGPS =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
      "gps";
    const dados = new FormData(event.currentTarget);
    const texto = (key: string) => String(dados.get(key) ?? "").trim();
    const query = new URLSearchParams();
    setErro("");
    for (const key of [
      "busca",
      "categoria",
      "subcategoria",
      "estado",
      "cidade",
    ]) {
      if (texto(key)) query.set(key, texto(key));
    }
    for (const key of ["precoMin", "precoMax"]) {
      const preco = texto(key);
      if (!preco) continue;
      if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(preco)) {
        setErro("Digite o preço em reais, como 12.000 ou 1500,50.");
        return;
      }
      query.set(key, String(parseBrazilianCurrency(preco)));
    }
    if (
      query.has("precoMax") &&
      Number(query.get("precoMin")) > Number(query.get("precoMax"))
    ) {
      setErro("O preço mínimo deve ser menor ou igual ao máximo.");
      return;
    }
    let ordem = params.get("ordenar");
    const local = texto("local");
    if (usarGPS || (local && (!temOrigem || local !== params.get("local")))) {
      setOcupado(true);
      try {
        const origem = usarGPS
          ? await gps()
          : await geocodificarEndereco(local + ", Brasil");
        if (!origem) {
          setErro("Local não encontrado. Tente informar a cidade e o estado.");
          return;
        }
        query.set("origemLat", origem.latitude.toFixed(2));
        query.set("origemLng", origem.longitude.toFixed(2));
        query.set("local", usarGPS ? "Minha localização" : local);
        ordem = "distancia";
      } catch {
        setErro("Verifique a permissão de localização ou informe sua cidade.");
        return;
      } finally {
        setOcupado(false);
      }
    } else if (local && temOrigem) {
      query.set("local", local);
      query.set("origemLat", params.get("origemLat")!);
      query.set("origemLng", params.get("origemLng")!);
    } else if (ordem === "distancia") {
      ordem = null;
    }
    if (!ativo.current) return;
    if (ordem && ordem !== "recentes") query.set("ordenar", ordem);
    setAberto(false);
    router.push(query.size ? "/anuncios?" + query : "/anuncios");
  }

  return (
    <aside className="min-w-0 self-start rounded-2xl border border-slate-200 bg-white text-emerald-950">
      <button
        type="button"
        className="flex w-full items-center gap-2 px-4 py-3 text-sm font-extrabold lg:hidden"
        aria-controls="filtros"
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        <SlidersHorizontal size={18} />
        Busca e filtros
        <ChevronDown
          size={18}
          className={"ml-auto " + (aberto ? "rotate-180" : "")}
        />
      </button>
      <form
        id="filtros"
        onSubmit={aplicar}
        className={(aberto ? "block" : "hidden") + " p-5 pt-2 lg:block lg:pt-5"}
      >
        <h2 className="mb-5 hidden items-center gap-2 text-lg font-extrabold lg:flex">
          <SlidersHorizontal size={18} />
          Filtros
        </h2>
        <fieldset disabled={ocupado} className="min-w-0 space-y-4">
          <label className={rotulo}>
            <span>Buscar anúncios</span>
            <input
              name="busca"
              list="lista-marcas"
              type="search"
              maxLength={100}
              placeholder="Marca, modelo ou produto"
              defaultValue={params.get("busca") || ""}
              className={campo}
            />
          </label>
          <datalist id="lista-marcas">
            {(categoria === "Peças" ? partBrands : bikeBrands).map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <label className={rotulo}>
              <span>Categoria</span>
              <select
                name="categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className={campo}
              >
                <option value="">Todas</option>
                {listingTypes.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className={rotulo}>
              <span>Tipo</span>
              <select
                key={categoria}
                name="subcategoria"
                defaultValue={
                  categoria === params.get("categoria")
                    ? params.get("subcategoria") || ""
                    : ""
                }
                className={campo}
                disabled={!subcategorias.length}
              >
                <option value="">Todos</option>
                {subcategorias.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            <label className={rotulo}>
              <span>De (R$)</span>
              <input
                name="precoMin"
                inputMode="decimal"
                maxLength={16}
                placeholder="Mínimo"
                defaultValue={formatPrice(params.get("precoMin"))}
                className={campo}
              />
            </label>
            <label className={rotulo}>
              <span>Até (R$)</span>
              <input
                name="precoMax"
                inputMode="decimal"
                maxLength={16}
                placeholder="Máximo"
                defaultValue={formatPrice(params.get("precoMax"))}
                className={campo}
              />
            </label>
          </div>
          <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2">
            <label className={rotulo}>
              <span>Estado</span>
              <select
                className={campo}
                name="estado"
                defaultValue={params.get("estado") || ""}
              >
                <option value="">UF</option>
                {brazilianStates.map(({ uf, name }) => (
                  <option key={uf} title={name}>
                    {uf}
                  </option>
                ))}
              </select>
            </label>
            <label className={rotulo}>
              <span>Cidade</span>
              <input
                name="cidade"
                maxLength={100}
                placeholder="Todas"
                defaultValue={params.get("cidade") || ""}
                className={campo}
              />
            </label>
          </div>
          <label className={rotulo + " border-t border-slate-100 pt-4"}>
            <span>Ordenar por proximidade</span>
            <input
              className={campo}
              name="local"
              maxLength={100}
              placeholder="Cidade ou bairro de origem"
              defaultValue={params.get("local") || ""}
            />
          </label>
          {erro && (
            <p className="text-sm text-red-700" role="alert">
              {erro}
            </p>
          )}
          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            <Search size={17} />
            {ocupado ? "Buscando…" : "Buscar"}
          </button>
          <button
            type="submit"
            value="gps"
            className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <LocateFixed size={17} />
            Próximo de mim
          </button>
        </fieldset>
      </form>
    </aside>
  );
}
