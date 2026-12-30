import { unstable_cache } from "next/cache";
import { edicao, fontes, lerRSS, reunir, type Fonte } from "./feeds";

const limite = 1024 * 1024;
export async function obterFeed(fonte: Fonte) {
  const r = await fetch(fonte.rss, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(7000),
    headers: { Accept: "application/rss+xml, application/xml, text/xml" },
  });
  if (!r.ok || !r.body || Number(r.headers.get("content-length")) > limite)
    throw new Error("Feed indisponível");
  const leitor = r.body.getReader();
  const decoder = new TextDecoder();
  let xml = "",
    lidos = 0;
  while (true) {
    const { value, done } = await leitor.read();
    if (done) break;
    lidos += value.length;
    if (lidos > limite) {
      await leitor.cancel();
      throw new Error("Feed muito grande");
    }
    xml += decoder.decode(value, { stream: true });
  }
  const noticias = lerRSS(xml + decoder.decode(), fonte);
  if (!noticias.length) throw new Error("Sem notícias recentes");
  return { noticias, consulta: new Date().toISOString() };
}

// A página e o cron usam a mesma chave. Cada fonte tem sua própria entrada
// para que uma falha não descarte as outras nem exija baixar tudo de novo.
function lerEdicao(fonte: Fonte, dia: string) {
  return unstable_cache(obterFeed, ["rss-v1", dia], { revalidate: 48 * 3600 })(
    fonte,
  );
}

export async function atualizarNoticias() {
  const dia = edicao();
  const resultados = await Promise.allSettled(
    fontes.map((f) => lerEdicao(f, dia)),
  );
  const ok = resultados.flatMap((r) =>
    r.status === "fulfilled" ? [r.value] : [],
  );
  const falhas = fontes
    .filter((_, i) => resultados[i].status === "rejected")
    .map((f) => f.rss);
  return {
    dia,
    noticias: reunir(ok.flatMap((r) => r.noticias)),
    consulta: ok
      .map((r) => r.consulta)
      .sort()
      .at(-1),
    falhas,
  };
}
