export const partBrands = [
  "SRAM",
  "Shimano",
  "RockShox",
  "FOX",
  "Öhlins",
  "DT Swiss",
  "Magura",
  "Campagnolo",
  "Zipp",
  "Race Face",
  "Maxxis",
  "Continental",
  "FSA",
  "TRP",
  "Manitou",
  "Crankbrothers",
  "Schwalbe",
  "Vittoria",
  "ENVE",
  "Hope",
  "Roval",
  "Absolute",
  "Bosch",
  "Avinox",
  "SR Suntour",
  "Marzocchi",
];

export const categoriasPecas = [
  {
    nome: "Transmissão",
    imagem: "grupo",
    tipos: [
      "Grupo completo",
      "Câmbio/Transmissão",
      "Corrente/Cassete",
      "Pedivela",
    ],
  },
  {
    nome: "Suspensão",
    imagem: "suspensao",
    tipos: ["Suspensão", "Garfo", "Amortecedor traseiro", "Canote retrátil"],
  },
  {
    nome: "Freios e cockpit",
    imagem: "freios",
    tipos: ["Freios", "Guidão", "Selim", "Pedais"],
  },
  {
    nome: "Rodas e quadro",
    imagem: "rodas",
    tipos: ["Rodas/Aros", "Pneus", "Quadro", "Medidor de potência"],
  },
];

export const referencias = [
  {
    titulo: "Grupos e transmissões",
    linhas: [
      {
        nome: "SRAM XX SL Eagle AXS",
        busca: "SRAM XX SL",
        dica: "Para XC. A SRAM não recomenda a corrente nem o cassete XX SL em e-MTB.",
        url: "https://www.sram.com/en/service/articles/Will-Eagle-Transmission-Fit-my-ebike",
      },
      {
        nome: "SRAM XX Eagle AXS",
        busca: "SRAM XX",
        dica: "Confira o encaixe UDH no quadro e a versão do pedivela para o seu motor.",
        url: "https://www.sram.com/en/sram/models/gs-xx-e-d2",
      },
      {
        nome: "Shimano XTR M9200 Di2",
        busca: "Shimano XTR",
        dica: "Confira o cassete e a gaiola do câmbio. As versões GS e SGS usam faixas diferentes.",
        url: "https://bike.shimano.com/stories/article/shimano-xtr-m9200-di2-mountain-bike-components.html",
      },
      {
        nome: "Shimano XTR Di2 para e-MTB",
        busca: "M9260",
        dica: "Veja se o câmbio é de 11 ou 12 velocidades e se a alimentação é compatível com a bike.",
        url: "https://bike.shimano.com/en-NA/stories/article/xtr-explained-e-mtb.html",
      },
    ],
  },
  {
    titulo: "Suspensões de XC e enduro",
    linhas: [
      {
        nome: "RockShox SID Ultimate",
        busca: "RockShox SID",
        dica: "Para XC. Na versão Flight Attendant, confira sensores, bateria e controle.",
        url: "https://www.sram.com/en/rockshox/models/fs-sid-ufa-d2",
      },
      {
        nome: "FOX 34 SL Factory",
        busca: "FOX 34",
        dica: "Para XC e maratona. Confira o curso, a espiga e o tipo de trava.",
        url: "https://ridefox.com/collections/cross-country/products/34-sl-factory-gripsl",
      },
      {
        nome: "RockShox ZEB Ultimate",
        busca: "RockShox ZEB",
        dica: "Para enduro. Verifique o cartucho, o eixo e a última revisão.",
        url: "https://www.sram.com/en/rockshox/models/fs-zeb-ufa-b1",
      },
      {
        nome: "FOX 38 Factory GRIP X2",
        busca: "FOX 38",
        dica: "Para trilhas técnicas. Confira o curso máximo permitido pelo fabricante do quadro.",
        url: "https://ridefox.com/products/my27-fox-38-factory",
      },
      {
        nome: "Öhlins RXF38 m.3",
        busca: "RXF38",
        dica: "Confirme se o garfo é a ar ou de mola e qual regulagem acompanha a peça.",
        url: "https://www.ohlins.com/en-us/about-us/news/dh38-m-2-rxf38-m-3",
      },
    ],
  },
];
