import { XMLParser } from "fast-xml-parser";
import { decode } from "html-entities";

export const assuntos = [
  "Copa do Mundo MTB",
  "Tour de France",
  "MTB",
  "Estrada",
  "Mercado",
] as const;
export type Assunto = (typeof assuntos)[number];
export type Fonte = { nome: string; rss: string; assunto?: Assunto };
export type Noticia = {
  titulo: string;
  fonte: string;
  url: string;
  publicada: string;
  assuntos: Assunto[];
};
export const fontes: Fonte[] = [
  {
    nome: "Ciclo Sul",
    rss: "https://revistaciclosul.com.br/category/mtb/feed/",
    assunto: "MTB",
  },
  {
    nome: "Ciclo Sul",
    rss: "https://revistaciclosul.com.br/category/road/feed/",
    assunto: "Estrada",
  },
  {
    nome: "Bike aos Pedaços",
    rss: "https://bikeaospedacos.com.br/tag/copa-do-mundo-de-mtb/feed/",
    assunto: "Copa do Mundo MTB",
  },
  {
    nome: "Ciclo Sul",
    rss: "https://revistaciclosul.com.br/tag/tour-de-france/feed/",
    assunto: "Tour de France",
  },
  { nome: "Bike aos Pedaços", rss: "https://bikeaospedacos.com.br/feed/" },
  { nome: "Brujulabike", rss: "https://br.brujulabike.com/feed/" },
  { nome: "CiMTB", rss: "https://cimtb.com.br/feed/", assunto: "MTB" },
  { nome: "Bike Magazine", rss: "https://bikemagazine.com.br/feed/" },
  {
    nome: "Aliança Bike",
    rss: "https://aliancabike.org.br/feed/",
    assunto: "Mercado",
  },
];

function assuntosDaMateria(texto: string, fonte: Fonte) {
  const temas = new Set<Assunto>();
  if (fonte.assunto) temas.add(fonte.assunto);
  const s = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (
    /copa do mundo|world cup|world series/.test(s) &&
    /mtb|mountain bike|xco|downhill|\bdh\b|xci|xcm|xcc/.test(s)
  )
    temas.add("Copa do Mundo MTB");
  if (/tour de france|volta a franca|tour feminino|tour femmes/.test(s))
    temas.add("Tour de France");
  if (
    temas.has("Copa do Mundo MTB") ||
    /mtb|mountain bike|downhill|cross.country|\b(xco|xcc|xcm|dh)\b/.test(s)
  )
    temas.add("MTB");
  if (
    temas.has("Tour de France") ||
    /estrada|worldtour|world tour|giro d.italia|vuelta|pelotao|speed/.test(s)
  )
    temas.add("Estrada");
  if (
    /mercado|lancamento|tecnologia|industria|componente|equipamento|negocio|varejo/.test(
      s,
    )
  )
    temas.add("Mercado");
  return assuntos.filter((a) => temas.has(a));
}

// Somente metadados públicos. Nunca usamos o HTML nem as imagens de terceiros.
function linha(valor: unknown) {
  return typeof valor === "string"
    ? decode(valor)
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

export function lerRSS(
  xml: string,
  fonte: Fonte,
  agora = Date.now(),
): Noticia[] {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml))
    throw new Error("Declaração XML não permitida");
  const parser = new XMLParser({
    processEntities: false,
    ignoreAttributes: true,
    parseTagValue: false,
    isArray: (tag) => tag === "item" || tag === "category",
  });
  const itens = parser.parse(xml)?.rss?.channel?.item;
  if (!Array.isArray(itens)) throw new Error("RSS inválido");
  const origem = new URL(fonte.rss).origin;
  const saida: Noticia[] = [];
  for (const item of itens.slice(0, 40)) {
    if (!item) continue;
    const titulo = linha(item.title);
    const data = Date.parse(linha(item.pubDate));
    if (
      !titulo ||
      titulo.length > 300 ||
      !Number.isFinite(data) ||
      data > agora ||
      agora - data > 180 * 86400000
    )
      continue;
    let url: URL;
    try {
      url = new URL(linha(item.link));
    } catch {
      continue;
    }
    if (
      url.origin !== origem ||
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname === "/" ||
      url.href.length > 1500
    )
      continue;
    url.hash = "";
    for (const key of Array.from(url.searchParams.keys()))
      if (/^utm_|^fbclid$/i.test(key)) url.searchParams.delete(key);
    const temas = Array.isArray(item.category)
      ? item.category.map(linha).join(" ")
      : "";
    saida.push({
      titulo,
      fonte: fonte.nome,
      url: url.href,
      publicada: new Date(data).toISOString(),
      assuntos: assuntosDaMateria(titulo + " " + temas, fonte),
    });
  }
  return saida;
}

export function reunir(noticias: Noticia[]) {
  const unicas = new Map<string, Noticia>();
  for (const n of noticias) {
    const anterior = unicas.get(n.url);
    if (!anterior) unicas.set(n.url, { ...n });
    else
      anterior.assuntos = assuntos.filter(
        (t) => anterior.assuntos.includes(t) || n.assuntos.includes(t),
      );
  }
  return [...unicas.values()].sort((a, b) =>
    b.publicada.localeCompare(a.publicada),
  );
}

// Janela diária iniciada às 09h UTC (06h em Brasília).
export function edicao(agora = Date.now()) {
  return new Date(agora - 9 * 3600000).toISOString().slice(0, 10);
}
