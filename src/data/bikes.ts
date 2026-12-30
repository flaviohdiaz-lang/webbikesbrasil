// Revisão editorial de 29/12/2026. Conferir os catálogos antes de trocar as referências.
// A vitrine é ilustrativa. Preço e disponibilidade são exclusivos dos anúncios.
export const highlights = [
  {
    brand: "Amflow",
    model: "PX Carbon Pro",
    type: "E-MTB",
    source: "https://www.amflowbikes.com/px-carbon/specs",
  },
  {
    brand: "Specialized",
    model: "S-Works Turbo Levo R",
    type: "E-MTB",
    source: "https://www.specialized.com/br/pt/s-works-turbo-levo-r/p/4291045",
  },
  {
    brand: "Trek",
    model: "Fuel+ EX 9.9 X0 AXS Gen 2",
    type: "E-MTB",
    source: "https://www.trekbikes.com/br/pt_BR/fuel-plus-gen-2/",
  },
  {
    brand: "Scott",
    model: "Spark RC SL",
    type: "MTB XC",
    source: "https://www.scott-sports.com/gb/en/product/scott-spark-rc-sl-bike",
  },
];

export const featuredBikes = [
  ...highlights,
  {
    brand: "Cannondale",
    model: "Scalpel Carbon LAB71",
    type: "MTB XC",
    source:
      "https://www.cannondale.com/pt-br/bikes/mountain/cross-country/scalpel/scalpel-lab71",
  },
  {
    brand: "Canyon",
    model: "Lux World Cup CFR XX SL AXS",
    type: "MTB XC",
    source:
      "https://www.canyon.com/en-gb/mountain-bikes/cross-country-bikes/lux/cfr/lux-world-cup-cfr-xx-sl-axs/4410.html",
  },
  {
    brand: "Santa Cruz",
    model: "Vala XX AXS Lite RSV",
    type: "E-MTB",
    source:
      "https://www.santacruzbicycles.com/pages/products/vala-xx-axs-lite-rsv",
  },
  {
    brand: "Orbea",
    model: "Wild LT M-LTD RS",
    type: "E-MTB",
    source: "https://www.orbea.com/en-int/wild-lt-m-ltd-rs?color=X8",
  },
  {
    brand: "Caloi",
    model: "E-Vibe Lift",
    type: "E-MTB",
    source: "https://caloi.com/produto/e-vibe-lift/",
  },
  {
    brand: "Oggi",
    model: "Forza Avinox",
    type: "E-MTB",
    source: "https://oggibikes.com.br/bike/forza-avinox/",
  },
  {
    brand: "Pinarello",
    model: "DOGMA F",
    type: "SPEED",
    source:
      "https://pinarello.com/usa/en/bikes/road/competition/new-dogma-f/dogma-f",
  },
  {
    brand: "Colnago",
    model: "Y1Rs",
    type: "SPEED",
    source: "https://www.colnago.com/en-us/premium-bikes/y1rs-road-bike",
  },
];

export const bikeBrands = [
  ...featuredBikes.map((b) => b.brand),
  "BMC",
  "Cervélo",
  "Corratec",
  "Cube",
  "Focus",
  "Giant",
  "GT",
  "Ibis",
  "Kona",
  "Lapierre",
  "Liv",
  "Merida",
  "Mondraker",
  "Mosso",
  "Pivot",
  "Rocky Mountain",
  "Sense",
  "Soul",
  "Swift",
  "Transition",
  "Wilier",
  "Yeti",
  "YT",
];
