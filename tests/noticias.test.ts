import { describe, it, expect, vi, afterEach } from "vitest";
import { edicao, lerRSS, reunir, fontes } from "@/lib/noticias/feeds";
import { obterFeed } from "@/lib/noticias/atualizar";
import { GET } from "@/app/api/cron/noticias/route";
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
const fonte = { nome: "Revista", rss: "https://revista.example/feed/" };
const hoje = Date.parse("2026-12-29T20:00:00Z");
const item = (
  url = "https://revista.example/item",
  data = "Tue, 29 Dec 2026 11:17:00 +0000",
) =>
  "<rss><channel><item><title><![CDATA[<b>Copa do Mundo</b> &amp; MTB]]></title><link>" +
  url +
  "</link><pubDate>" +
  data +
  "</pubDate><description>texto completo</description></item></channel></rss>";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe("coleta diária de notícias", () => {
  it("troca de edição às 09 UTC", () => {
    expect(edicao(Date.parse("2027-01-01T08:59:59Z"))).toBe("2026-12-31");
    expect(edicao(Date.parse("2027-01-01T09:00:00Z"))).toBe("2027-01-01");
  });
  it("lê o título sem conteúdo HTML, descarta o corpo e agrupa assuntos", () => {
    expect(lerRSS(item(), fonte, hoje)).toEqual([
      {
        titulo: "Copa do Mundo & MTB",
        url: "https://revista.example/item",
        fonte: fonte.nome,
        publicada: "2026-12-29T11:17:00.000Z",
        assuntos: ["Copa do Mundo MTB", "MTB"],
      },
    ]);
  });
  it("ignora links externos à fonte, credenciais na URL e datas inválidas", () => {
    for (const url of [
      "http://revista.example/item",
      "https://outro.example/post",
      "https://a@revista.example/post",
      "sem-url",
    ])
      expect(lerRSS(item(url), fonte, hoje)).toEqual([]);
    for (const data of ["inválida", "2027-10-26", "2017-10-26"])
      expect(lerRSS(item(undefined, data), fonte, hoje)).toEqual([]);
  });
  it("rejeita declarações de entidades e conteúdo fora de RSS", () => {
    expect(() => lerRSS("<!DOCTYPE rss>" + item(), fonte, hoje)).toThrow();
    expect(() => lerRSS("<html/>", fonte, hoje)).toThrow();
  });
  it("consolida links repetidos e mantém as notícias mais recentes primeiro", () => {
    const base = lerRSS(item(), fonte, hoje)[0];
    const link = lerRSS(
      item(base.url + "?utm_source=site#fim"),
      fonte,
      hoje,
    )[0];
    const antiga = {
      ...base,
      url: base.url + "2",
      publicada: "2026-10-11T00:00:00Z",
    };
    const lista = reunir([antiga, base, { ...link, assuntos: ["Mercado"] }]);
    expect(lista).toHaveLength(2);
    expect(lista[0].assuntos).toContain("Mercado");
  });
  it("limita o tamanho do download", async () => {
    vi.stubGlobal("fetch", async () => new Response("x".repeat(1048577)));
    await expect(obterFeed(fonte)).rejects.toThrow("muito grande");
  });
  it("exige a credencial do servidor para o agendamento", async () => {
    vi.stubEnv("CRON_SECRET", "teste");
    expect(
      (await GET(new Request("https://example.com/?secret=teste"))).status,
    ).toBe(401);
    vi.stubEnv("CRON_SECRET", "");
    expect((await GET(new Request("https://example.com/"))).status).toBe(401);
  });
  it("continua com os demais feeds se um estiver fora do ar", async () => {
    vi.stubEnv("CRON_SECRET", "teste");
    vi.spyOn(Date, "now").mockReturnValue(hoje);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (url: string) =>
      url === fontes[0].rss
        ? new Response(null, { status: 503 })
        : new Response(item(new URL(url).origin + "/item")),
    );
    const res = await GET(
      new Request("https://example.com/", {
        headers: { Authorization: "Bearer teste" },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      feeds: fontes.length - 1,
      falhas: [fontes[0].rss],
    });
  });
});
