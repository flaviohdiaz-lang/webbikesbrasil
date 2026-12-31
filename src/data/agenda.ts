export type Prova = {
  id: string;
  nome: string;
  modalidade: "MTB" | "Speed" | "Gravel" | "Multimodal";
  inicio: string;
  fim?: string;
  cidade: string;
  uf: string;
  url: string;
  detalhe: string;
  inscricao?: string;
};

// Conferido em 29/12/2026. Datas civis locais. Links de inscrição por prova,
// sem promessa de vagas. Evitar links de cadastro genérico e edições antigas.
export const agenda: Prova[] = [
  {
    id: "gp-ravelli-4fun-2027",
    nome: "GP Ravelli 4Fun – Caminho das Pedras",
    modalidade: "MTB",
    inicio: "2027-02-20",
    fim: "2027-02-21",
    cidade: "São Thomé das Letras",
    uf: "MG",
    url: "https://www.activesports.com.br/evento-detalhes/gpravelli-4fun-caminho-das-pedras/200",
    inscricao:
      "https://www.activesports.com.br/evento-detalhes/gpravelli-4fun-caminho-das-pedras/200",
    detalhe:
      "Ultramaratona em duas etapas. A categoria Pro percorre cerca de 70 km no sábado e 42 km no domingo. Para e-bikes, o primeiro dia tem 49 km.",
  },
  {
    id: "uci-gravel-camboriu-2027",
    nome: "UCI Gravel World Series Brasil",
    modalidade: "Gravel",
    inicio: "2027-03-07",
    cidade: "Camboriú",
    uf: "SC",
    url: "https://www.ucigravelbrasil.com.br/",
    detalhe:
      "Etapa catarinense do circuito mundial de gravel, com sede no campus Camboriú do Instituto Federal Catarinense.",
  },
  {
    id: "bikingman-555-serra-geral-2027",
    nome: "BikingMan 555 Serra Geral",
    modalidade: "Gravel",
    inicio: "2027-03-26",
    fim: "2027-03-28",
    cidade: "Orleans",
    uf: "SC",
    url: "https://bikingman.com/pt/555serrageral-2027-pt/",
    inscricao:
      "https://dashboard.bikingman.com/en/course/a4e27de3-eff6-4ff9-842b-9129c3857d7d/show",
    detalhe:
      "Ultraciclismo em estradas de terra e asfalto pelas serras de Santa Catarina e do Rio Grande do Sul.",
  },
  {
    id: "bikingman-333-serra-geral-2027",
    nome: "BikingMan 333 Serra Geral",
    modalidade: "Gravel",
    inicio: "2027-03-27",
    fim: "2027-03-28",
    cidade: "Orleans",
    uf: "SC",
    url: "https://bikingman.com/pt/555serrageral-2027-pt/",
    inscricao:
      "https://dashboard.bikingman.com/en/course/2940f814-38ea-4c1c-93f1-2206b1912c44/show",
    detalhe:
      "Primeira edição do percurso de 300 km, com limite de 33 horas e largada em Orleans.",
  },
  // Datas das provas de estrada no calendário https://brasil.letapeseries.com/
  {
    id: "letape-cunha-2027",
    nome: "L’Étape Cunha by Tour de France",
    modalidade: "Speed",
    inicio: "2027-04-04",
    cidade: "Cunha",
    uf: "SP",
    url: "https://cunha.letapeseries.com/",
    inscricao:
      "https://www.ticketsports.com.br/e/letapecunhabytdfpresentedbynubank2027",
    detalhe:
      "Abertura da série brasileira nas montanhas de Cunha, com percursos de 53 e 111 km.",
  },
  {
    id: "cimtb-conceicao-2027",
    nome: "Copa Internacional de MTB – 1ª etapa",
    modalidade: "MTB",
    inicio: "2027-04-08",
    fim: "2027-04-11",
    cidade: "Conceição do Mato Dentro",
    uf: "MG",
    url: "https://cimtb.com.br/etapas/conceicao-do-mato-dentro-2027/",
    detalhe:
      "Abertura da temporada da CiMTB. A programação de 2027 inclui categorias para bikes com pedal assistido.",
  },
  {
    id: "festival-brasil-ride-2027",
    nome: "Festival Brasil Ride",
    modalidade: "MTB",
    inicio: "2027-05-26",
    fim: "2027-05-29",
    cidade: "Botucatu",
    uf: "SP",
    url: "https://www.brasilride.com.br/provas/festival-brasil-ride-2027/",
    inscricao: "https://app.sprinta.com.br/event/305536afee85fad9ef",
    detalhe:
      "MTB e e-bike Pro de 27 a 29 de maio. No sábado, há também opções de um dia e prova infantil.",
  },
  {
    id: "cimtb-congonhas-2027",
    nome: "Copa Internacional de MTB – 2ª etapa",
    modalidade: "MTB",
    inicio: "2027-06-17",
    fim: "2027-06-20",
    cidade: "Congonhas",
    uf: "MG",
    url: "https://cimtb.com.br/etapas/congonhas-2027/",
    detalhe:
      "Segunda das três etapas da CiMTB. Congonhas recebe a Copa Internacional pela 22ª vez.",
  },
  {
    id: "letape-serra-negra-2027",
    nome: "L’Étape Serra Negra by Tour de France",
    modalidade: "Speed",
    inicio: "2027-06-27",
    cidade: "Serra Negra",
    uf: "SP",
    url: "https://serranegra.letapeseries.com/",
    inscricao:
      "https://www.ticketsports.com.br/e/letapeserranegrabytdfpresentedbynubank2027",
    detalhe:
      "Segunda parada da série brasileira, nas estradas de montanha do Circuito das Águas Paulista.",
  },
  {
    id: "cimtb-araxa-2027",
    nome: "Copa Internacional de MTB – 3ª etapa",
    modalidade: "MTB",
    inicio: "2027-08-12",
    fim: "2027-08-15",
    cidade: "Araxá",
    uf: "MG",
    url: "https://cimtb.com.br/etapas/araxa-2027/",
    detalhe:
      "Encerramento da temporada da CiMTB, depois das etapas de Conceição do Mato Dentro e Congonhas.",
  },
  {
    id: "letape-campos-2027",
    nome: "L’Étape Campos do Jordão by Tour de France",
    modalidade: "Speed",
    inicio: "2027-09-26",
    cidade: "Campos do Jordão",
    uf: "SP",
    url: "https://camposdojordao.letapeseries.com/",
    inscricao:
      "https://www.ticketsports.com.br/e/letape-campos-do-jordao-by-tour-de-france-presented-by-nubank-2027-88440",
    detalhe:
      "A série brasileira chega à Serra da Mantiqueira para a terceira prova de estrada da temporada.",
  },
  {
    id: "bikingman-333-mantiqueira-2027",
    nome: "BikingMan 333 Mantiqueira",
    modalidade: "Gravel",
    inicio: "2027-10-09",
    fim: "2027-10-10",
    cidade: "Santo Antônio do Pinhal",
    uf: "SP",
    url: "https://bikingman.com/pt/brazil-2027-pt/",
    inscricao:
      "https://dashboard.bikingman.com/en/course/820bcf31-46e1-4656-bdc7-557f04d731d7/show",
    detalhe:
      "Desafio de 300 km em estradas de terra da Mantiqueira com limite de 33 horas.",
  },
  {
    id: "bikingman-1000-mantiqueira-2027",
    nome: "BikingMan Brasil 1000",
    modalidade: "Gravel",
    inicio: "2027-10-11",
    fim: "2027-10-16",
    cidade: "Santo Antônio do Pinhal",
    uf: "SP",
    url: "https://bikingman.com/pt/brazil-2027-pt/",
    inscricao:
      "https://dashboard.bikingman.com/en/course/0197a6f0-2d7a-45d0-9d6f-d190aaae0bb5/show",
    detalhe:
      "Ultraciclismo de longa distância com largada e chegada em Santo Antônio do Pinhal, na Serra da Mantiqueira.",
  },
  {
    id: "brasil-ride-paraiba-2027",
    nome: "Brasil Ride Paraíba",
    modalidade: "MTB",
    inicio: "2027-10-23",
    fim: "2027-10-30",
    cidade: "João Pessoa",
    uf: "PB",
    url: "https://www.brasilride.com.br/provas/brasil-ride-paraiba-2027/",
    inscricao: "https://app.sprinta.com.br/event/305536ad74efa8e813",
    detalhe:
      "Ultramaratona de sete etapas entre João Pessoa e Serra da Raiz, com categorias para bicicletas elétricas.",
  },
  // Calendário internacional https://ucigranfondoworldseries.com/en/calendar/
  // distingue a prova de 08/11/2026 da edição de 07/11/2027 em Timbó.
  {
    id: "uci-granfondo-timbo-2027",
    nome: "UCI Gran Fondo World Series Brasil",
    modalidade: "Speed",
    inicio: "2027-11-07",
    cidade: "Timbó",
    uf: "SC",
    url: "https://ucigranfondoworldseries.com/en/timbo-2027/",
    detalhe:
      "Prova de estrada no Vale do Itajaí. A série internacional informa percursos de 80 e 108 km.",
  },
];
