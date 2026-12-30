import { describe, expect, it } from "vitest";
import {
  composeListing,
  emptyListing,
  partKeys,
} from "@/components/compose-listing";
import { listingSubcategories } from "@/data/listing-form";
import { partLabels, readSpecs } from "@/lib/specs";

const part = {
  ...emptyListing,
  adType: "Peças" as const,
  subcategory: "Grupo completo",
  title: "Grupo completo",
  brand: "SRAM",
  model: "XX SL Eagle AXS",
  condition: "Usada",
  description: "Fotos da peça.\n\nRetirada em São Paulo.",
  compatibility: "Quadro com interface UDH",
  speeds: "1×12",
  mount: "Full Mount",
  freehub: "XD",
  accessories: "Cassete, corrente, câmbio e controle",
  service: "Inspecionado em novembro",
};

describe("Peças de alto desempenho", () => {
  it("mantém marca e modelo pesquisáveis no título e preserva o texto da descrição", () => {
    const result = composeListing(part);
    expect(result.title).toBe("Grupo completo SRAM XX SL Eagle AXS");
    const { specs, description } = readSpecs(result.description);
    expect(description).toBe(part.description);
    expect(specs).toEqual({
      Condição: part.condition,
      Compatibilidade: part.compatibility,
      Velocidades: part.speeds,
      "Padrão de montagem": part.mount,
      "Núcleo da roda livre": part.freehub,
      "Itens incluídos": part.accessories,
      "Revisão e manutenção": part.service,
    });
  });
  it.each(["Câmbio Shimano Deore XT", "Câmbio Shimano", "Câmbio"])(
    "evita repetir marca ou modelo em %s",
    (title) => {
      const result = composeListing({
        ...part,
        title,
        subcategory: "Câmbio/Transmissão",
        brand: "Shimano",
        model: "Deore XT",
      });
      expect(result.title).toBe("Câmbio Shimano Deore XT");
    },
  );
  it("mantém a marca ao lado do modelo quando o nome já inclui parte dos dados", () => {
    expect(
      composeListing({ ...part, title: "Grupo completo XX SL Eagle AXS" })
        .title,
    ).toBe("Grupo completo SRAM XX SL Eagle AXS");
    expect(
      composeListing({
        ...part,
        title: "Grupo completo SRAM",
        model: "SRAM XX SL Eagle AXS",
      }).title,
    ).toBe("Grupo completo SRAM XX SL Eagle AXS");
  });
  it("aceita peças sem ficha, marca ou modelo", () => {
    const result = composeListing({
      ...emptyListing,
      adType: "Peças",
      subcategory: "Garfo",
      title: "Garfo rígido 29",
      description: part.description,
    });
    expect(result.title).toBe("Garfo rígido 29");
    expect(result.description).toBe(part.description);
  });
  it.each(["Garfo", "Suspensão"])(
    "limita %s aos campos pertinentes",
    (subcategory) => {
      const result = composeListing({
        ...part,
        subcategory,
        travel: "160 mm",
        rim: "29”",
        steerer: "Cônica",
        axle: "15 × 110 mm",
        shockSize: "205 × 60 mm",
      });
      const { specs } = readSpecs(result.description);
      expect(specs).toMatchObject({
        Curso: "160 mm",
        Aro: "29”",
        Espiga: "Cônica",
        Eixo: "15 × 110 mm",
      });
      expect(specs).not.toHaveProperty("Velocidades");
      expect(specs).not.toHaveProperty(partLabels.shockSize);
    },
  );
  it("distingue a medida e a fixação do amortecedor traseiro", () => {
    const { specs } = readSpecs(
      composeListing({
        ...part,
        subcategory: "Amortecedor traseiro",
        shockSize: "205 × 60 mm",
        fixation: "Trunnion",
        steerer: "Cônica",
      }).description,
    );
    expect(specs).toMatchObject({
      [partLabels.shockSize]: "205 × 60 mm",
      Fixação: "Trunnion",
    });
    expect(specs).not.toHaveProperty("Espiga");
  });
  it("mantém todas as especificações opcionais disponíveis para a comparação", () => {
    const keys = listingSubcategories.Peças.flatMap(partKeys);
    expect(new Set([...keys, "compatibility"])).toEqual(
      new Set(Object.keys(partLabels)),
    );
    for (const subcategory of listingSubcategories.Peças) {
      const extras = Object.fromEntries(
        partKeys(subcategory).map((key) => [key, "valor informado"]),
      );
      const { specs } = readSpecs(
        composeListing({ ...part, subcategory, ...extras }).description,
      );
      for (const key of partKeys(subcategory))
        expect(specs[partLabels[key]]).toBe("valor informado");
    }
  });
});
