"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarPlus, MapPin, Search, X } from "lucide-react";
import type { Prova } from "@/data/agenda";
import { dias, filtrarProvas, mesAno } from "@/lib/agenda";

const campo =
  "h-11 min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold";
const cores = {
  MTB: "bg-blue-50 text-blue-800",
  Speed: "bg-red-50 text-red-800",
  Gravel: "bg-amber-50 text-amber-900",
  Multimodal: "bg-slate-100 text-slate-700",
};

function Evento({ prova: p }: { prova: Prova }) {
  const [mes, ano] = mesAno(p.inicio).split(" ");
  const destino = p.inscricao || p.url;
  return (
    <article
      id={p.id}
      className="grid scroll-mt-5 grid-cols-[4rem_minmax(0,1fr)] items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition target:border-cobalt hover:shadow-sm sm:grid-cols-[6.75rem_minmax(0,1fr)] sm:gap-x-6 sm:p-6 lg:grid-cols-[6.75rem_minmax(0,1fr)_11rem] lg:items-center"
    >
      <div className="flex flex-col items-center gap-0.5 self-start rounded-xl bg-slate-50 py-3 text-center lg:self-center">
        <span className="text-xs font-extrabold tracking-widest text-cobalt uppercase">
          {mes.slice(0, 3)}
        </span>
        <span className="font-extrabold tracking-tighter tabular-nums text-lg sm:text-3xl">
          {dias(p)}
        </span>
        <span className="text-xs font-semibold text-slate-600">{ano}</span>
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span
            className={
              "rounded-md px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide " +
              cores[p.modalidade]
            }
          >
            {p.modalidade}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-600 sm:text-sm">
            <MapPin size={15} className="shrink-0" />
            {p.cidade}, {p.uf}
          </span>
        </div>
        <h2 className="my-2 text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
          <a
            className="inline hover:text-cobalt hover:underline"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {p.nome}{" "}
            <ArrowUpRight
              className="inline align-[-.1em] text-slate-500"
              size={16}
            />
          </a>
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          {p.detalhe}
        </p>
      </div>
      <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-start-2 sm:col-span-1 lg:col-start-3 lg:flex-col">
        <a
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-cobalt px-4 text-sm font-bold text-white hover:bg-blue-800 lg:w-full"
          href={destino}
          target="_blank"
          rel="noopener noreferrer"
        >
          {p.inscricao ? "Inscrições" : "Ver evento"}
          <ArrowUpRight size={16} />
        </a>
        <a
          download
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold hover:bg-blue-50 hover:text-cobalt lg:w-full"
          href={"/eventos/" + p.id + "/calendario"}
          title={"Baixar calendário de " + p.nome + " (.ics)"}
        >
          <CalendarPlus size={16} />
          Salvar data
        </a>
      </div>
    </article>
  );
}

export default function Agenda({ provas }: { provas: Prova[] }) {
  const [modalidade, setModalidade] = useState("");
  const [mes, setMes] = useState("");
  const [uf, setUf] = useState("");
  const [busca, setBusca] = useState("");
  const meses = [
    ...new Set(
      provas.flatMap((p) => [
        p.inicio.slice(0, 7),
        (p.fim ?? p.inicio).slice(0, 7),
      ]),
    ),
  ].sort();
  const estados = [...new Set(provas.map((p) => p.uf))].sort();
  const filtradas = filtrarProvas(provas, modalidade, mes, uf, busca);
  const limpar = () => {
    setModalidade("");
    setMes("");
    setUf("");
    setBusca("");
  };
  return (
    <section aria-label="Próximos eventos">
      <div className="mt-7 flex flex-wrap justify-between gap-4">
        <div
          role="group"
          aria-label="Modalidade da prova"
          className="flex flex-wrap gap-1 rounded-xl bg-slate-200/70 p-1"
        >
          {["", "MTB", "Speed", "Gravel"].map((tipo) => (
            <button
              key={tipo}
              aria-pressed={tipo === modalidade}
              className="rounded-lg px-2.5 py-2 text-sm font-bold hover:bg-white/70 aria-pressed:bg-ink aria-pressed:text-white sm:px-5"
              onClick={() => setModalidade(tipo)}
            >
              {tipo || "Todas"}
            </button>
          ))}
        </div>
        <div className="grid min-w-0 grow grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto] lg:max-w-xl">
          <label
            className={
              campo + " col-span-2 flex items-center gap-2 sm:col-span-1"
            }
          >
            <Search size={17} className="shrink-0 text-cobalt" />
            <input
              type="search"
              className="h-full w-full min-w-0 text-base sm:text-sm"
              aria-label="Buscar prova ou cidade"
              placeholder="Prova ou cidade"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <select
            className={campo}
            aria-label="Mês do evento"
            value={mes}
            onChange={(e) => setMes(e.target.value)}
          >
            <option value="">Todos os meses</option>
            {meses.map((m) => (
              <option key={m} value={m}>
                {mesAno(m)}
              </option>
            ))}
          </select>
          <select
            className={campo}
            aria-label="Estado do evento"
            value={uf}
            onChange={(e) => setUf(e.target.value)}
          >
            <option value="">Todo o Brasil</option>
            {estados.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="my-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span aria-live="polite" className="font-bold">
          {filtradas.length === 1 ? "1 prova" : filtradas.length + " provas"}
        </span>
        {(modalidade || busca || uf || mes) && (
          <button
            onClick={limpar}
            className="inline-flex items-center gap-1 font-bold text-cobalt hover:underline"
          >
            <X size={14} />
            Limpar filtros
          </button>
        )}
        <span className="text-xs text-slate-600 sm:ml-auto">
          Confirme a programação e as vagas com a organização.
        </span>
      </div>
      <div className="space-y-3">
        {filtradas.map((p) => (
          <Evento key={p.id} prova={p} />
        ))}
      </div>
      {!filtradas.length && (
        <p className="rounded-xl bg-white px-5 py-9 text-center text-slate-600">
          {provas.length
            ? "Nenhuma prova encontrada com esses filtros."
            : "Ainda não há provas futuras nesta seleção."}
        </p>
      )}
    </section>
  );
}
