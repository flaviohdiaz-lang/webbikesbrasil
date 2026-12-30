export const partLabels = {
  compatibility: "Compatibilidade",
  speeds: "Velocidades",
  mount: "Padrão de montagem",
  freehub: "Núcleo da roda livre",
  travel: "Curso",
  rim: "Aro",
  steerer: "Espiga",
  axle: "Eixo",
  shockSize: "Medida entre eixos × curso",
  fixation: "Fixação",
  postDiameter: "Diâmetro do canote",
  crankLength: "Comprimento do braço",
};

// As fichas novas ocupam o primeiro bloco da descrição já existente.
// Nunca descarte o texto de um anúncio antigo que não siga esse formato.
export const specLabels = [
  "Condição",
  "Ano",
  "Tamanho do quadro",
  "Transmissão",
  "Suspensão",
  "Rodas",
  "Quilometragem",
  "Motor",
  "Torque máximo",
  "Bateria",
  "Tipo de bateria",
  "Saúde da bateria",
  "Ciclos da bateria",
  "Horas do motor",
  ...Object.values(partLabels),
  "Itens incluídos",
  "Revisão e manutenção",
  "Comprovante de compra",
  "Garantia informada",
];

export function readSpecs(text: string) {
  const specs: Record<string, string> = {};
  const split = text.indexOf("\n\n");
  if (split < 0) return { specs, description: text };
  for (const line of text.slice(0, split).split("\n")) {
    const separator = line.indexOf(": ");
    const key = line.slice(0, separator);
    if (separator < 1 || !specLabels.includes(key) || key in specs)
      return { specs: {}, description: text };
    specs[key] = line.slice(separator + 2);
  }
  return { specs, description: text.slice(split + 2) };
}
