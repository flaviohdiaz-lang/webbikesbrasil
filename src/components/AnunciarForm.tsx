"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  CircleCheck,
  MapPin,
  X,
} from "lucide-react";
import {
  brazilianStates,
  listingTypes,
  listingSubcategories,
  type ListingType,
} from "@/data/listing-form";
import {
  formatBrazilianCurrency,
  formatBrazilianCurrencyInput,
} from "@/lib/currency";
import {
  compressListingPhoto,
  isAllowedImageType,
} from "@/lib/image-compression";
import {
  formatBrazilianPhoneInput,
  isValidBrazilianPhone,
  parseBrazilianPhone,
} from "@/lib/phone";
import { bikeBrands } from "@/data/bikes";
import { partBrands } from "@/data/pecas";
import { partLabels } from "@/lib/specs";
import { composeListing, emptyListing, partKeys } from "./compose-listing";

const partExamples: Record<keyof typeof partLabels, string> = {
  compatibility: "Bikes e componentes compatíveis",
  speeds: "Ex. 1×12 ou 2×11",
  mount: "Informe o encaixe ou a interface",
  freehub: "Ex. XD, XDR, HG ou Micro Spline",
  travel: "Ex. 160 mm",
  rim: "Ex. 29” ou 27,5”",
  steerer: "Ex. Cônica, cortada em 18 cm",
  axle: "Ex. Boost 15 × 110 mm",
  shockSize: "Ex. 205 × 60 mm",
  fixation: "Ex. Trunnion ou olhal",
  postDiameter: "Ex. 31,6 mm",
  crankLength: "Ex. 170 mm",
};

const steps = ["Detalhes", "Fotos e contato", "Revisão"];
const maxPhotos = 3;
const input =
  "block mt-1.5 min-w-0 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-700";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60";
const grid = "grid gap-5 sm:grid-cols-2";
const section =
  "rounded-2xl border border-slate-200 bg-white p-5 text-sm font-bold text-slate-800 shadow-sm sm:p-8";

type Photo = { file: File; preview: string };

export default function AnunciarForm() {
  const [form, setForm] = useState(emptyListing);
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [published, setPublished] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const urls = useRef(new Set<string>());
  const busy = loading || compressing;
  const subcategories = form.adType ? listingSubcategories[form.adType] : [];
  const { bike, electric, part, title, description, price } =
    composeListing(form);

  useEffect(() => {
    const previews = urls.current;
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function focusHeading() {
    requestAnimationFrame(() => heading.current?.focus());
  }

  function go(next: number) {
    setStep(next);
    setError("");
    setExpired(false);
    focusHeading();
  }

  function field(key: Exclude<keyof typeof form, "adType">) {
    return {
      id: key,
      value: form[key],
      className: input,
      onChange: (
        event: ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
      ) => {
        const value = event.target.value;
        setForm((prev) => ({
          ...prev,
          [key]:
            key === "whatsapp"
              ? formatBrazilianPhoneInput(value)
              : key === "price"
                ? formatBrazilianCurrencyInput(value)
                : value,
        }));
        setError("");
      },
    };
  }

  function removePhoto(photo: Photo) {
    URL.revokeObjectURL(photo.preview);
    urls.current.delete(photo.preview);
    setPhotos(photos.filter((p) => p !== photo));
    setError("");
  }

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length || busy) return;
    if (photos.length + files.length > maxPhotos)
      return setError(
        "Escolha até três fotos no total. Nenhum arquivo dessa seleção foi adicionado.",
      );
    if (!files.every(isAllowedImageType))
      return setError("Escolha fotos em JPG, PNG ou WebP.");
    setError("");
    setCompressing(true);
    try {
      const compressed: File[] = [];
      for (const file of files)
        compressed.push(await compressListingPhoto(file));
      const added = compressed.map((file) => {
        const preview = URL.createObjectURL(file);
        urls.current.add(preview);
        return { file, preview };
      });
      setPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível processar as fotos.",
      );
    } finally {
      setCompressing(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (step === 0) {
      if (bike && (!form.brand.trim() || !form.model.trim()))
        return setError("Informe a marca e o modelo.");
      if (part && !form.title.trim() && !form.model.trim())
        return setError("Informe o nome ou o modelo da peça.");
      if (!title || !form.description.trim())
        return setError("Preencha o título e a descrição.");
      if (title.length > 140 || description.length > 5000)
        return setError(
          "Reduza o título para 140 caracteres e a descrição com os detalhes para 5.000.",
        );
      if (!Number.isFinite(price) || price < 0 || price >= 1_000_000_000)
        return setError("Informe um preço em reais, como 12.500,00.");
      return go(1);
    }
    if (step === 1) {
      if (!form.city.trim()) return setError("Informe sua cidade.");
      if (!isValidBrazilianPhone(form.whatsapp))
        return setError("Informe um WhatsApp válido com DDD.");
      return go(2);
    }
    setLoading(true);
    setError("");
    setExpired(false);
    try {
      const body = new FormData();
      const values = {
        titulo: title,
        categoria: form.adType,
        subcategoria: form.subcategory,
        descricao: description,
        preco: String(price),
        cidade: form.city.trim(),
        estado: form.state,
        whatsapp: parseBrazilianPhone(form.whatsapp),
      };
      Object.entries(values).forEach(([key, value]) => body.append(key, value));
      photos.forEach((photo) => body.append("fotos", photo.file));
      const response = await fetch("/api/anuncios", { method: "POST", body });
      if (response.status === 401) {
        setExpired(true);
        return setError(
          "Sua sessão expirou. Entre em outra aba e volte aqui para publicar sem perder os dados.",
        );
      }
      if (response.status === 413)
        return setError(
          "O envio excedeu o limite. Volte e escolha fotos menores.",
        );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        return setError(
          data?.error ||
            "Não foi possível publicar o anúncio. Confira os dados e tente de novo.",
        );
      if (!data?.id)
        return setError(
          "Confira seus anúncios em Minha conta antes de tentar de novo.",
        );
      setPublished(String(data.id));
      urls.current.forEach((url) => URL.revokeObjectURL(url));
      urls.current.clear();
      setPhotos([]);
      setForm(emptyListing);
      focusHeading();
    } catch {
      setError(
        "Não recebemos a confirmação. Verifique sua conexão e consulte Minha conta antes de tentar de novo.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (published)
    return (
      <section className={section} role="status">
        <CircleCheck size={40} className="mb-4 text-emerald-700" />
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-2xl font-extrabold tracking-tight"
        >
          Anúncio publicado!
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link
            className={button}
            href={"/anuncios/" + encodeURIComponent(published)}
          >
            Ver anúncio <ArrowRight size={18} />
          </Link>
          <Link href="/minha-conta" className="underline">
            Minha conta
          </Link>
          <button
            type="button"
            onClick={() => {
              setPublished("");
              go(0);
            }}
          >
            Criar outro anúncio
          </button>
        </div>
      </section>
    );

  return (
    <form className={section} onSubmit={submit}>
      <ol
        className="mb-7 flex gap-3 text-xs sm:gap-6 sm:text-sm"
        aria-label="Etapas do anúncio"
      >
        {steps.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 border-b-[3px] pb-3 ${i <= step ? "border-emerald-700 text-emerald-900" : "border-slate-200 text-slate-500"}`}
          >
            <button
              type="button"
              className="flex items-center gap-1.5 text-left"
              disabled={busy || i >= step}
              onClick={() => go(i)}
            >
              {i < step ? <Check size={16} /> : i + 1} {label}
            </button>
          </li>
        ))}
      </ol>
      <h2
        ref={heading}
        tabIndex={-1}
        className="mb-5 text-2xl font-extrabold tracking-tight text-emerald-950"
      >
        {
          [
            "O que você quer anunciar?",
            "Fotos e contato",
            "Confira seu anúncio",
          ][step]
        }
      </h2>
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        {step === 0 && (
          <>
            <div className={grid}>
              <label>
                Tipo de anúncio
                <select
                  id="adType"
                  className={input}
                  value={form.adType}
                  required
                  onChange={(e) => {
                    const adType = e.target.value as ListingType;
                    setForm((prev) => ({
                      ...prev,
                      ...(prev.adType === "Peças" || adType === "Peças"
                        ? {
                            brand: "",
                            model: "",
                            title: "",
                            condition: "",
                            accessories: "",
                            service: "",
                          }
                        : {}),
                      adType,
                      subcategory: "",
                    }));
                    setError("");
                  }}
                >
                  <option value="" disabled>
                    Escolha uma categoria
                  </option>
                  {listingTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {!!subcategories.length && (
                <label>
                  Subcategoria
                  <select {...field("subcategory")} required>
                    <option value="" disabled>
                      Escolha uma opção
                    </option>
                    {subcategories.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {bike ? (
              <div className={grid}>
                <label>
                  Marca
                  <input
                    {...field("brand")}
                    required
                    maxLength={40}
                    list="bike-brands"
                    placeholder="Ex. Amflow"
                  />
                  <datalist id="bike-brands">
                    {bikeBrands.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </label>
                <label>
                  Modelo
                  <input
                    {...field("model")}
                    required
                    maxLength={90}
                    placeholder={
                      electric ? "Ex. PX Carbon Pro" : "Ex. Supercaliber"
                    }
                  />
                </label>
                <fieldset className="col-span-full rounded-xl bg-slate-50 p-4">
                  <legend className="float-left mb-4 w-full">
                    Ficha técnica{" "}
                    <span className="font-medium text-slate-600">
                      (opcional)
                    </span>
                  </legend>
                  <div className={grid + " clear-both"}>
                    <label>
                      Condição
                      <select {...field("condition")}>
                        <option value="">Selecione</option>
                        <option>Nova</option>
                        <option>Usada</option>
                      </select>
                    </label>
                    <label>
                      Ano
                      <input
                        {...field("year")}
                        type="number"
                        min={1800}
                        max={new Date().getFullYear() + 2}
                        placeholder="Ex. 2026"
                      />
                    </label>
                    <label>
                      Tamanho do quadro
                      <input
                        {...field("frame")}
                        maxLength={25}
                        placeholder="Ex. M, 17” ou 54 cm"
                      />
                    </label>
                    <label>
                      Transmissão
                      <input
                        {...field("groupset")}
                        maxLength={75}
                        placeholder="Ex. Shimano XT 12v"
                      />
                    </label>
                    {electric && (
                      <>
                        <label>
                          Motor
                          <input
                            {...field("motor")}
                            maxLength={75}
                            placeholder="Ex. DJI Avinox"
                          />
                        </label>
                        <label>
                          Bateria (Wh)
                          <input
                            {...field("battery")}
                            type="number"
                            min={1}
                            max={99999}
                            placeholder="Ex. 800"
                          />
                        </label>
                      </>
                    )}
                  </div>
                </fieldset>
                {electric && (
                  <details className="col-span-full rounded-xl border border-slate-200 p-4">
                    <summary className="cursor-pointer">
                      Motor e bateria{" "}
                      <span className="font-medium text-slate-600">
                        (opcional)
                      </span>
                    </summary>
                    <p className="mt-3 mb-4 font-medium text-slate-600">
                      Use o diagnóstico do sistema para informar a saúde da
                      bateria. O percentual de carga atual é outro dado. Deixe
                      em branco o que não puder confirmar.
                    </p>
                    <div className={grid}>
                      <label>
                        Tipo de bateria
                        <select {...field("batteryType")}>
                          <option value="">Selecione</option>
                          <option>Removível</option>
                          <option>Fixa</option>
                        </select>
                      </label>
                      <label>
                        Saúde da bateria (%)
                        <input
                          {...field("batteryHealth")}
                          type="number"
                          min={0}
                          max={100}
                          step="0.1"
                          placeholder="Ex. 95"
                        />
                      </label>
                      <label>
                        Ciclos da bateria
                        <input
                          {...field("cycles")}
                          type="number"
                          min={0}
                          max={99999}
                          placeholder="Ex. 80"
                        />
                      </label>
                      <label>
                        Horas do motor
                        <input
                          {...field("hours")}
                          type="number"
                          min={0}
                          max={999999}
                          step="0.1"
                          placeholder="Ex. 170"
                        />
                      </label>
                      <label>
                        Torque máximo (Nm)
                        <input
                          {...field("torque")}
                          type="number"
                          min={1}
                          max={9999}
                          step="0.1"
                          placeholder="Ex. 105"
                        />
                      </label>
                    </div>
                  </details>
                )}
                <details className="col-span-full rounded-xl border border-slate-200 p-4">
                  <summary className="cursor-pointer">
                    Componentes e histórico{" "}
                    <span className="font-medium text-slate-600">
                      (opcional)
                    </span>
                  </summary>
                  <div className={grid + " mt-4"}>
                    <label>
                      Suspensão e curso
                      <input
                        {...field("suspension")}
                        maxLength={90}
                        placeholder="Ex. FOX 36, 160/150 mm"
                      />
                    </label>
                    <label>
                      Rodas
                      <input
                        {...field("wheels")}
                        maxLength={60}
                        placeholder="Ex. 29” e 27,5”"
                      />
                    </label>
                    <label>
                      Quilometragem (km)
                      <input
                        {...field("mileage")}
                        type="number"
                        min={0}
                        max={9999999}
                        step="0.1"
                        placeholder="Ex. 1450"
                      />
                    </label>
                    <label>
                      Comprovante de compra
                      <select {...field("documents")}>
                        <option value="">Selecione</option>
                        <option>Nota fiscal disponível</option>
                        <option>Outro comprovante disponível</option>
                        <option>Sem comprovante</option>
                      </select>
                    </label>
                    <label className="col-span-full">
                      Itens incluídos
                      <input
                        {...field("accessories")}
                        maxLength={100}
                        placeholder={
                          electric
                            ? "Ex. Carregador e extensor de 235 Wh"
                            : "Ex. Pedais e rodas extras"
                        }
                      />
                    </label>
                    <label className="col-span-full">
                      Última revisão e peças trocadas
                      <input
                        {...field("service")}
                        maxLength={140}
                        placeholder="Ex. Suspensão revisada em julho de 2026"
                      />
                    </label>
                    <label className="col-span-full">
                      Garantia e condições de transferência
                      <input
                        {...field("warranty")}
                        maxLength={100}
                        placeholder="Informe o prazo e se vale para o próximo dono"
                      />
                    </label>
                  </div>
                  <p className="mt-3 font-medium text-slate-600">
                    Não publique documentos, números de série ou dados fiscais
                    no anúncio.
                  </p>
                </details>
              </div>
            ) : part ? (
              <div className={grid}>
                <label className="col-span-full">
                  Nome da peça
                  <input
                    {...field("title")}
                    required={!form.model.trim()}
                    maxLength={140}
                    placeholder="Ex. Grupo completo ou câmbio traseiro"
                  />
                </label>
                <label>
                  Marca (opcional)
                  <input
                    {...field("brand")}
                    maxLength={40}
                    list="part-brands"
                    placeholder="Ex. SRAM ou Shimano"
                  />
                  <datalist id="part-brands">
                    {partBrands.map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
                </label>
                <label>
                  Modelo (opcional)
                  <input
                    {...field("model")}
                    maxLength={90}
                    placeholder="Ex. XX SL Eagle AXS ou Deore XT"
                  />
                </label>
                {title && (
                  <p
                    className={
                      "col-span-full wrap-anywhere font-medium " +
                      (title.length > 140 ? "text-red-700" : "text-slate-600")
                    }
                  >
                    Título do anúncio · <strong>{title}</strong> ({title.length}
                    /140)
                  </p>
                )}
                <fieldset className="col-span-full min-w-0 rounded-xl bg-slate-50 p-4">
                  <legend className="float-left mb-4 w-full">
                    Ficha da peça{" "}
                    <span className="font-medium text-slate-600">
                      (opcional)
                    </span>
                  </legend>
                  <div className={grid + " clear-both"}>
                    <label>
                      Condição
                      <select {...field("condition")}>
                        <option value="">Selecione</option>
                        <option>Nova</option>
                        <option>Usada</option>
                      </select>
                    </label>
                    <label>
                      {partLabels.compatibility}
                      <input
                        {...field("compatibility")}
                        maxLength={150}
                        placeholder={partExamples.compatibility}
                      />
                    </label>
                    {partKeys(form.subcategory).map((key) => (
                      <label key={key}>
                        {partLabels[key]}
                        <input
                          {...field(key)}
                          maxLength={80}
                          placeholder={
                            key === "axle" && form.subcategory === "Pedivela"
                              ? "Ex. DUB ou 24 mm"
                              : partExamples[key]
                          }
                        />
                      </label>
                    ))}
                    <label>
                      Itens incluídos
                      <input
                        {...field("accessories")}
                        maxLength={140}
                        placeholder="Liste o que acompanha a peça"
                      />
                    </label>
                    <label>
                      Última revisão
                      <input
                        {...field("service")}
                        maxLength={140}
                        placeholder="Data e serviço realizado"
                      />
                    </label>
                  </div>
                </fieldset>
              </div>
            ) : (
              <label className="block">
                Título
                <input
                  {...field("title")}
                  required
                  maxLength={140}
                  placeholder="Dê um nome ao anúncio"
                />
              </label>
            )}
            <label className="block">
              Descrição
              <textarea
                {...field("description")}
                required
                rows={4}
                maxLength={5000}
                placeholder={
                  electric
                    ? "Conte como usou a bike e descreva o estado de conservação."
                    : bike
                      ? "Descreva os componentes, as revisões e as marcas de uso."
                      : "O que o interessado precisa saber?"
                }
              />
              {(bike || part) && (
                <span
                  className={
                    description.length > 5000
                      ? "font-medium text-red-700"
                      : "font-medium text-slate-600"
                  }
                >
                  {description.length} de 5.000 caracteres com a ficha técnica
                </span>
              )}
            </label>
            <label className="block">
              Preço (R$)
              <input
                {...field("price")}
                required
                inputMode="decimal"
                maxLength={16}
                placeholder="Ex. 12.500,00"
              />
            </label>
          </>
        )}
        {step === 1 && (
          <>
            <label className="block rounded-xl border border-dashed border-emerald-800/40 bg-emerald-50/60 p-4">
              <span className="flex items-center gap-2">
                <Camera size={19} /> Fotos do anúncio ({photos.length}/
                {maxPhotos})
              </span>
              <span className="mt-2 block font-medium text-slate-600">
                Até três fotos em JPG, PNG ou WebP. A primeira será a capa.
              </span>
              <input
                id="photos"
                className="mt-4 w-full text-sm file:mr-2 file:rounded-lg file:bg-emerald-900 file:px-3 file:py-2 file:font-bold file:text-white disabled:opacity-50"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={photos.length >= maxPhotos}
                onChange={addPhotos}
              />
            </label>
            {compressing && <p role="status">Preparando as fotos…</p>}
            {!!photos.length && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo, i) => (
                  <div key={photo.preview} className="relative text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                      src={photo.preview}
                      alt={"Prévia da foto " + (i + 1)}
                    />
                    <button
                      type="button"
                      aria-label={"Remover foto " + (i + 1)}
                      onClick={() => removePhoto(photo)}
                      className="absolute top-1 right-1 rounded-full bg-white p-2 shadow"
                    >
                      <X size={18} />
                    </button>
                    {i === 0 ? (
                      <span className="block py-2 text-emerald-800">Capa</span>
                    ) : (
                      <button
                        type="button"
                        className="py-2 underline"
                        onClick={() =>
                          setPhotos([
                            photo,
                            ...photos.filter((p) => p !== photo),
                          ])
                        }
                      >
                        Usar como capa
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className={grid}>
              <label>
                Cidade
                <input
                  {...field("city")}
                  required
                  maxLength={100}
                  autoComplete="address-level2"
                  placeholder="Ex. São Paulo"
                />
              </label>
              <label>
                Estado
                <select
                  {...field("state")}
                  required
                  autoComplete="address-level1"
                >
                  <option value="" disabled>
                    Selecione o estado
                  </option>
                  {brazilianStates.map(({ name, uf }) => (
                    <option key={uf} value={uf}>
                      {name} ({uf})
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              WhatsApp com DDD
              <input
                {...field("whatsapp")}
                required
                type="tel"
                autoComplete="tel-national"
                placeholder="(11) 99999-9999"
              />
            </label>
            <p className="text-sm leading-relaxed font-medium text-slate-600">
              Seu número de WhatsApp ficará público. O e-mail da conta não
              aparece no anúncio. Evite incluir dados pessoais na descrição ou
              nas fotos.
            </p>
          </>
        )}
        {step === 2 && (
          <article className="space-y-4 wrap-anywhere">
            {!!photos.length && (
              <div className="flex flex-wrap gap-2">
                {photos.map(({ preview }, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={preview}
                    src={preview}
                    alt={i === 0 ? "Capa" : "Foto " + (i + 1)}
                    className={
                      i === 0
                        ? "max-h-80 w-full rounded-xl bg-slate-50 object-contain"
                        : "size-20 rounded-lg object-cover"
                    }
                  />
                ))}
              </div>
            )}
            <p className="text-xs tracking-wider text-emerald-800 uppercase">
              {[form.adType, form.subcategory].filter(Boolean).join(" · ")}
            </p>
            <h3 className="text-2xl font-extrabold">{title}</h3>
            <p className="text-2xl font-extrabold text-emerald-800">
              {formatBrazilianCurrency(price)}
            </p>
            <p className="whitespace-pre-wrap text-base leading-relaxed font-medium">
              {description}
            </p>
            <p className="flex items-center gap-2 border-t border-slate-200 pt-4">
              <MapPin size={16} />
              {form.city.trim()}, {form.state}
            </p>
            <p>WhatsApp público · {form.whatsapp}</p>
          </article>
        )}
      </fieldset>
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl bg-red-50 p-4 font-medium text-red-800"
        >
          {error}{" "}
          {expired && (
            <a
              href="/sign-in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline"
            >
              Entrar em nova aba
            </a>
          )}
        </div>
      )}
      <div className="mt-7 flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
        {step > 0 && (
          <button
            type="button"
            className="mr-auto px-2 py-3 hover:underline"
            disabled={busy}
            onClick={() => go(step - 1)}
          >
            Voltar
          </button>
        )}
        <button type="submit" className={button} disabled={busy}>
          {loading
            ? "Publicando…"
            : ["Continuar", "Revisar anúncio", "Publicar anúncio"][step]}
          <ArrowRight size={18} />
        </button>
      </div>
    </form>
  );
}
