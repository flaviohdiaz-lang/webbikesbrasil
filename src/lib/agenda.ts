import type { Prova } from "@/data/agenda";

export function dataBrasil(agora = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
  }).format(agora);
}

export function proximasProvas(provas: Prova[], hoje = dataBrasil()) {
  return provas
    .filter((p) => (p.fim ?? p.inicio) >= hoje)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

const meses = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function mesAno(data: string) {
  return meses[Number(data.slice(5, 7)) - 1] + " " + data.slice(0, 4);
}

export function dias(prova: Prova) {
  const { inicio, fim } = prova;
  const dia = inicio.slice(8);
  if (!fim || inicio === fim) return dia;
  if (fim.slice(0, 7) === inicio.slice(0, 7)) return dia + "–" + fim.slice(8);
  return (
    dia + "/" + inicio.slice(5, 7) + "–" + fim.slice(8) + "/" + fim.slice(5, 7)
  );
}

function normalizar(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function filtrarProvas(
  provas: Prova[],
  modalidade: string,
  mes: string,
  uf: string,
  busca: string,
) {
  const termos = normalizar(busca).split(" ");
  return provas.filter((p) => {
    if (modalidade && p.modalidade !== modalidade) return false;
    if (uf && p.uf !== uf) return false;
    if (
      mes &&
      (p.inicio.slice(0, 7) > mes || (p.fim ?? p.inicio).slice(0, 7) < mes)
    )
      return false;
    const texto = normalizar(
      [p.nome, p.cidade, p.uf, p.modalidade, p.detalhe].join(" "),
    );
    return termos.every((t) => texto.includes(t));
  });
}
