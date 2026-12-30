// Para um servidor de desenvolvimento já em execução. Na Vercel use o cron.
const port = Number(process.argv[2] ?? process.env.PORT ?? 3000);
if (
  !Number.isInteger(port) ||
  port < 1 ||
  port > 65535 ||
  !process.env.CRON_SECRET
) {
  throw new Error("Defina CRON_SECRET no .env.local e confira a porta.");
}

async function consultar() {
  const res = await fetch("http://127.0.0.1:" + port + "/api/cron/noticias", {
    redirect: "error",
    signal: AbortSignal.timeout(30000),
    headers: { Authorization: "Bearer " + process.env.CRON_SECRET },
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const { dia, total, feeds } = await res.json();
  console.log("[notícias]", dia, total, "matérias em", feeds, "feeds");
}

async function ciclo() {
  try {
    await consultar();
    const agora = new Date();
    const proxima = new Date(agora);
    proxima.setUTCHours(9, 0, 0, 0);
    if (proxima <= agora) proxima.setUTCDate(proxima.getUTCDate() + 1);
    setTimeout(ciclo, proxima - agora);
  } catch (erro) {
    console.error("[notícias]", erro.message, "Nova tentativa em 30 minutos.");
    setTimeout(ciclo, 30 * 60 * 1000);
  }
}
await ciclo();
