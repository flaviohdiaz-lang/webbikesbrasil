import { describe, it, expect } from "vitest";
import { composeListing, emptyListing } from "@/components/compose-listing";
import { readSpecs } from "@/lib/specs";
import {
  parseBrazilianPhone,
  formatBrazilianPhoneInput,
  isValidBrazilianPhone,
  toWhatsAppNumber,
} from "@/lib/phone";
import { bikeBrands, highlights } from "@/data/bikes";
import { existsSync } from "node:fs";

describe("Ficha de venda e comparação", () => {
  const bike = {
    ...emptyListing,
    adType: "Bicicletas Elétricas" as const,
    brand: "Amflow",
    model: "PX Carbon Pro",
    year: "2026",
    battery: "700",
    batteryHealth: "91",
    torque: "100",
    service: "Revisada em março",
    description: "Bike de teste\n\nOriginal.",
  };
  it.each(["42900", "42.900", "42.900,00", "R$ 42.900,00", "42900.00"])(
    "preserva o preço de %s",
    (price) => expect(composeListing({ ...bike, price }).price).toBe(42900),
  );
  it.each(["-10", "", "NaN", "1.0000,50"])("recusa %s", (price) =>
    expect(composeListing({ ...bike, price }).price).toBeNaN(),
  );
  it("preserva ficha de e-MTB e texto do vendedor", () => {
    const result = composeListing(bike);
    expect(result.title).toEqual("Amflow PX Carbon Pro 2026");
    const { specs, description } = readSpecs(result.description);
    expect(specs).toMatchObject({
      Bateria: "700 Wh",
      "Saúde da bateria": "91%",
      "Torque máximo": "100 Nm",
      "Revisão e manutenção": bike.service,
    });
    expect(description).toEqual(bike.description);
  });
  it("remove motor e bateria ao trocar para uma MTB convencional", () => {
    const { specs } = readSpecs(
      composeListing({ ...bike, adType: "Bicicletas" }).description,
    );
    expect(specs).not.toHaveProperty("Bateria");
    expect(specs).not.toHaveProperty("Torque máximo");
  });
  it("mantém anúncios antigos intactos", () => {
    const text = "Preço: a combinar\n\nTexto de um anúncio antigo";
    expect(readSpecs(text)).toEqual({ description: text, specs: {} });
  });
  it("não perde o DDD 55 ao copiar um contato internacional", () => {
    expect(formatBrazilianPhoneInput("+55 (55) 99999-1234")).toBe(
      "(55) 99999-1234",
    );
    expect(toWhatsAppNumber("55999991234")).toBe("5555999991234");
    expect(parseBrazilianPhone("+5519999991234")).toBe("19999991234");
    expect(isValidBrazilianPhone("00000000000")).toBe(false);
  });
  it("carrega uma imagem e uma referência por destaque", () => {
    for (const { brand, source } of highlights) {
      expect(bikeBrands).toContain(brand);
      expect(new URL(source).protocol).toBe("https:");
      expect(existsSync("public/" + brand.toLowerCase() + ".webp")).toBe(true);
    }
  });
});
