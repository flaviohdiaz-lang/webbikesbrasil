import type { Prova } from "@/data/agenda";

function texto(s: string) {
  return s.replace(/[\\,;]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");
}

// O formato iCalendar limita as linhas a 75 octetos, sem quebrar caracteres UTF-8.
function dobrar(linha: string) {
  let resultado = "",
    tamanho = 0;
  for (const letra of linha) {
    const n = Buffer.byteLength(letra);
    if (tamanho + n > 75) {
      resultado += "\r\n ";
      tamanho = 1;
    }
    resultado += letra;
    tamanho += n;
  }
  return resultado;
}

export function calendario(prova: Prova) {
  // Eventos de dia inteiro têm término exclusivo.
  const fim = new Date((prova.fim ?? prova.inicio) + "T00:00:00Z");
  fim.setUTCDate(fim.getUTCDate() + 1);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Web Bikes Brasil//Calendario de provas//PT-BR",
    "BEGIN:VEVENT",
    "UID:" + prova.id + "@webbikesbrasil.com.br",
    "DTSTAMP:" +
      new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d+Z$/, "Z"),
    "DTSTART;VALUE=DATE:" + prova.inicio.replaceAll("-", ""),
    "DTEND;VALUE=DATE:" + fim.toISOString().slice(0, 10).replaceAll("-", ""),
    "SUMMARY:" + texto(prova.nome),
    "LOCATION:" + texto(prova.cidade + ", " + prova.uf + ", Brasil"),
    "DESCRIPTION:" + texto(prova.detalhe + "\n" + prova.url),
    "URL:" + prova.url,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(dobrar)
    .join("\r\n");
}
