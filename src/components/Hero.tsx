"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  ChevronDown,
  MapPin,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { brazilianStates, listingTypes } from "@/data/listing-form";

import { partBrands } from "@/data/pecas";
import { highlights, bikeBrands } from "@/data/bikes";

function BikeSearch() {
  const router = useRouter();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim())
        params.set(key, value.trim());
    }
    router.push(params.size ? "/anuncios?" + params : "/anuncios");
  }

  return (
    <form
      action="/anuncios"
      onSubmit={search}
      role="search"
      className="wrap relative z-10 -mt-9 grid grid-cols-2 gap-2.5 rounded-2xl bg-white p-4 shadow-[0_8px_34px_#10255516] ring-1 ring-black/5 sm:p-5 md:-mt-12 md:grid-cols-[1.5fr_1fr_1fr_auto] md:gap-3 lg:p-6"
    >
      <label className="bike-search col-span-2 md:col-span-1">
        <Search aria-hidden size={22} />
        <input
          type="search"
          list="marcas"
          name="busca"
          aria-label="Marca, modelo ou produto"
          maxLength={100}
          placeholder="Marca ou modelo"
          className="min-w-0 flex-1 py-3 placeholder:text-slate-500"
        />
        <datalist id="marcas">
          {[...bikeBrands, ...partBrands].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </label>
      <label className="bike-search">
        <Bike aria-hidden size={22} />
        <select aria-label="Categoria" name="categoria">
          <option value="">Categoria</option>
          {listingTypes.map((c) => (
            <option key={c} value={c}>
              {c === "Bicicletas Elétricas" ? "E-bikes" : c}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden />
      </label>
      <label className="bike-search">
        <MapPin aria-hidden size={20} />
        <select aria-label="Estado" name="estado">
          <option value="">Brasil</option>
          {brazilianStates.map(({ name, uf }) => (
            <option value={uf} key={uf}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden />
      </label>
      <button className="col-span-2 flex items-center justify-center gap-3 rounded-xl bg-cobalt px-4 py-3 text-[15px] font-extrabold text-white transition hover:bg-[#103bc5] md:col-span-1 lg:px-8">
        Ver anúncios <ArrowRight size={19} strokeWidth={2.5} aria-hidden />
      </button>
    </form>
  );
}

export default function Hero() {
  const [bike, setBike] = useState(highlights[0]);
  const { brand, model, type } = bike;
  const target = "/anuncios?busca=" + encodeURIComponent(brand);

  return (
    <>
      <section
        aria-label="Marcas em destaque"
        className="relative isolate overflow-hidden bg-[#040b19] pb-12 text-white"
      >
        <div className="wrap relative flex flex-col justify-center pt-7 md:h-[clamp(320px,33.33vw,565px)] md:pt-0">
          <div className="mb-3 flex items-center gap-3 text-[10px] font-extrabold tracking-[.18em] uppercase text-white/90 md:mb-5 lg:text-xs">
            <span className="h-1 w-9 -skew-x-[32deg] bg-signal" />
            Ciclismo de alta performance
          </div>
          <h1 className="text-[clamp(2.45rem,5.1vw,4.125rem)] leading-[1.07] font-extrabold tracking-[-.04em] [word-spacing:.045em]">
            Encontre sua
            <br />
            <span className="text-[#84acff]">
              próxima bike<span className="text-signal">.</span>
            </span>
          </h1>
          <div className="hero-bikes">
            <Image
              key={brand}
              src={"/" + brand.toLowerCase() + ".webp"}
              alt={"Ilustração de " + type + " " + brand}
              fill
              preload={bike === highlights[0]}
              sizes="(max-width: 767px) 163vw, 100vw"
              className="object-contain object-right"
            />
          </div>
          <div
            className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 min-[390px]:gap-x-5 md:gap-x-3 md:mt-5 lg:gap-x-6 lg:mt-7"
            role="group"
            aria-label="Escolha uma marca"
          >
            {highlights.map((entry) => (
              <button
                key={entry.brand}
                type="button"
                aria-pressed={brand === entry.brand}
                onClick={() => setBike(entry)}
                className="border-b-2 border-transparent pb-2 text-[11px] min-[390px]:text-[13px] font-extrabold tracking-wider text-white/65 uppercase transition hover:text-white aria-pressed:border-signal aria-pressed:text-white lg:text-sm"
              >
                {entry.brand}
              </button>
            ))}
          </div>
          <p
            aria-live="polite"
            className="mt-3 text-sm font-medium text-white/80"
          >
            {type} ·{" "}
            <a
              className="underline decoration-white/30 underline-offset-4 hover:text-white"
              href={bike.source}
              target="_blank"
              rel="noopener noreferrer"
            >
              {model}
            </a>
            <span className="block text-[10px] tracking-wide text-slate-400 sm:ml-2 sm:inline">
              Imagem ilustrativa
            </span>
          </p>
          <Link
            href={target}
            aria-live="polite"
            className="mt-1 mb-4 flex w-fit items-center gap-1.5 py-1 text-sm font-semibold text-white/90 hover:text-[#9ebfff] md:mb-0 md:after:absolute md:after:inset-y-0 md:after:right-0 md:after:w-[58%] lg:mt-2"
          >
            Buscar {brand}
            <ArrowUpRight aria-hidden size={16} />
          </Link>
        </div>
      </section>
      <BikeSearch />
    </>
  );
}
