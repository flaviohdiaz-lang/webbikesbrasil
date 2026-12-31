import { describe, it, expect } from "vitest";
import { agenda } from "@/data/agenda";
import { dataBrasil, dias, filtrarProvas, proximasProvas } from "@/lib/agenda";
import { calendario } from "@/lib/calendario";
import { GET } from "@/app/eventos/[id]/calendario/route";
import { bikeBrands, featuredBikes } from "@/data/bikes";
import { categoriasPecas } from "@/data/pecas";
import { listingSubcategories } from "@/data/listing-form";
import { existsSync } from "node:fs";

describe("calendário de provas", () => {
  const ravelli = agenda.find((p) => p.id === "gp-ravelli-4fun-2027")!;
  it("usa a data de Brasília na virada do dia", () => {
    expect(dataBrasil(new Date("2027-02-22T02:59:59Z"))).toBe("2027-02-21");
    expect(dataBrasil(new Date("2027-02-22T03:00:00Z"))).toBe("2027-02-22");
  });
  it("retém a prova até o último dia e ordena por data", () => {
    expect(proximasProvas([...agenda].reverse(), "2027-02-21")[0]).toEqual(
      ravelli,
    );
    expect(proximasProvas(agenda, "2027-02-22")).not.toContain(ravelli);
    expect(dias(ravelli)).toBe("20–21");
  });
  it("combina filtros e aceita nomes sem acentos", () => {
    expect(
      filtrarProvas(agenda, "MTB", "2027-02", "MG", "Ravelli Sao thome"),
    ).toEqual([ravelli]);
    expect(
      filtrarProvas(agenda, "Speed", "2027-02", "MG", "Ravelli"),
    ).toHaveLength(0);
  });
  it("tem URLs HTTPS, períodos válidos e identificadores próprios para os arquivos", () => {
    expect(new Set(agenda.map((p) => p.id)).size).toBe(agenda.length);
    for (const p of agenda) {
      expect(p.id).toMatch(/^[a-z0-9-]+$/);
      expect((p.fim ?? p.inicio) >= p.inicio).toBe(true);
      for (const d of [p.inicio, p.fim ?? p.inicio])
        expect(new Date(d).toISOString().slice(0, 10)).toBe(d);
      for (const u of [p.url, p.inscricao ?? p.url])
        expect(new URL(u).protocol).toBe("https:");
    }
  });
  it("exporta eventos de dia inteiro com fim exclusivo e caracteres UTF-8", () => {
    const ics = calendario({
      ...ravelli,
      nome: "Prova, São Thomé; " + "ç".repeat(65),
    });
    expect(ics).toContain(
      "DTSTART;VALUE=DATE:20270220\r\nDTEND;VALUE=DATE:20270222",
    );
    expect(ics).toContain("SUMMARY:Prova\\, São Thomé\\;");
    for (const line of ics.split("\r\n"))
      expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(
      calendario({ ...ravelli, inicio: "2027-12-31", fim: undefined }),
    ).toContain("DTEND;VALUE=DATE:20280101");
  });
  it("entrega o arquivo da prova certa e recusa IDs desconhecidos", async () => {
    const baixar = (id: string) =>
      GET(new Request("https://example.com/"), {
        params: Promise.resolve({ id }),
      });
    expect((await baixar("inexistente")).status).toBe(404);
    const res = await baixar(ravelli.id);
    expect(res.headers.get("content-type")).toContain("text/calendar");
    expect(res.headers.get("content-disposition")).toContain(
      ravelli.id + ".ics",
    );
  });
});
it("mantém uma vitrine de pelo menos 12 marcas, sem duplicar e com imagem", () => {
  expect(featuredBikes.length).toBeGreaterThanOrEqual(12);
  expect(new Set(bikeBrands).size).toBe(bikeBrands.length);
  for (const b of featuredBikes) {
    expect(bikeBrands).toContain(b.brand);
    expect(
      existsSync(
        "public/" + b.brand.toLowerCase().replaceAll(" ", "-") + ".webp",
      ),
    ).toBe(true);
    expect(new URL(b.source).protocol).toBe("https:");
  }
});
it("inclui todos os tipos de peça do formulário no catálogo", () => {
  expect(categoriasPecas.flatMap((c) => c.tipos).sort()).toEqual(
    [...listingSubcategories["Peças"]].sort(),
  );
});
