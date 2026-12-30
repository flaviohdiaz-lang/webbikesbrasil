import type { ListingType } from "@/data/listing-form";
import { partLabels } from "@/lib/specs";

type PartKey = keyof typeof partLabels;

// Os mesmos campos controlam o formulário e a publicação. Não salve uma
// característica oculta depois que o vendedor trocar a subcategoria.
export function partKeys(category: string): PartKey[] {
  switch (category) {
    case "Câmbio/Transmissão":
    case "Grupo completo":
      return ["speeds", "mount", "freehub"];
    case "Corrente/Cassete":
      return ["speeds", "freehub"];
    case "Suspensão":
    case "Garfo":
      return ["travel", "rim", "steerer", "axle"];
    case "Amortecedor traseiro":
      return ["shockSize", "fixation"];
    case "Rodas/Aros":
      return ["rim", "axle", "freehub"];
    case "Pneus":
      return ["rim"];
    case "Pedivela":
      return ["crankLength", "axle", "mount", "speeds"];
    case "Canote retrátil":
      return ["postDiameter", "travel"];
    case "Medidor de potência":
    case "Freios":
      return ["mount"];
    default:
      return [];
  }
}

export const emptyListing = {
  compatibility: "",
  speeds: "",
  mount: "",
  freehub: "",
  travel: "",
  rim: "",
  steerer: "",
  axle: "",
  shockSize: "",
  fixation: "",
  postDiameter: "",
  crankLength: "",
  adType: "" as ListingType | "",
  subcategory: "",
  title: "",
  brand: "",
  model: "",
  condition: "",
  year: "",
  frame: "",
  groupset: "",
  motor: "",
  battery: "",
  suspension: "",
  wheels: "",
  mileage: "",
  batteryType: "",
  batteryHealth: "",
  cycles: "",
  hours: "",
  torque: "",
  accessories: "",
  service: "",
  documents: "",
  warranty: "",
  description: "",
  price: "",
  city: "",
  state: "",
  whatsapp: "",
};

function partTitle(form: typeof emptyListing) {
  const title = form.title.trim();
  const lower = title.toLowerCase();
  const brand = form.brand.trim();
  const model = form.model.trim();
  const includesBrand = brand && lower.includes(brand.toLowerCase());
  const fullModel = model.toLowerCase().startsWith(brand.toLowerCase() + " ")
    ? model.slice(brand.length).trim()
    : model;
  const modelIndex = lower.indexOf(fullModel.toLowerCase());
  if (fullModel && modelIndex >= 0 && brand && !includesBrand) {
    return title.slice(0, modelIndex) + brand + " " + title.slice(modelIndex);
  }
  return [title, !includesBrand && brand, modelIndex < 0 && fullModel]
    .filter(Boolean)
    .join(" ");
}

// Sem alterar a estrutura do banco, a busca por título encontra marca e modelo.
export function composeListing(form: typeof emptyListing) {
  const electric = form.adType === "Bicicletas Elétricas";
  const bike = electric || form.adType === "Bicicletas";
  const part = form.adType === "Peças";
  const title = bike
    ? [form.brand, form.model, form.year]
        .map((v) => v.trim())
        .filter(Boolean)
        .join(" ")
    : part
      ? partTitle(form)
      : form.title.trim();
  const electricValue = (value: string, unit = "") =>
    electric && value ? value + unit : "";
  const fields = bike
    ? [
        ["Condição", form.condition],
        ["Ano", form.year],
        ["Tamanho do quadro", form.frame],
        ["Transmissão", form.groupset],
        ["Suspensão", form.suspension],
        ["Rodas", form.wheels],
        ["Quilometragem", form.mileage ? form.mileage + " km" : ""],
        ["Motor", electricValue(form.motor)],
        ["Torque máximo", electricValue(form.torque, " Nm")],
        ["Bateria", electricValue(form.battery, " Wh")],
        ["Tipo de bateria", electricValue(form.batteryType)],
        ["Saúde da bateria", electricValue(form.batteryHealth, "%")],
        ["Ciclos da bateria", electricValue(form.cycles)],
        ["Horas do motor", electricValue(form.hours, " h")],
        ["Itens incluídos", form.accessories],
        ["Revisão e manutenção", form.service],
        ["Comprovante de compra", form.documents],
        ["Garantia informada", form.warranty],
      ]
    : part
      ? [
          ["Condição", form.condition],
          [partLabels.compatibility, form.compatibility],
          ...partKeys(form.subcategory).map((key) => [
            partLabels[key],
            form[key],
          ]),
          ["Itens incluídos", form.accessories],
          ["Revisão e manutenção", form.service],
        ]
      : [];
  const specs = fields
    .filter(([, value]) => value.trim())
    .map(([label, value]) => label + ": " + value.trim());
  const description = [specs.join("\n"), form.description.trim()]
    .filter(Boolean)
    .join("\n\n");
  // Não transformar "2500" em R$ 25,00. Aceitar também o teclado decimal com ponto.
  const value = form.price.trim().replace(/^R\$\s*/i, "");
  const price = /^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(value)
    ? Number(value.replaceAll(".", "").replace(",", "."))
    : /^\d+\.\d{1,2}$/.test(value)
      ? Number(value)
      : NaN;
  return { bike, electric, part, title, description, price };
}
