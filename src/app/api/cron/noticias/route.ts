import { atualizarNoticias } from "@/lib/noticias/atualizar";
import { fontes } from "@/lib/noticias/feeds";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret)
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  const { dia, noticias, consulta, falhas } = await atualizarNoticias();
  if (falhas.length) console.warn("[noticias] Fontes indisponíveis", falhas);
  return Response.json(
    {
      dia,
      consulta,
      feeds: fontes.length - falhas.length,
      total: noticias.length,
      falhas,
    },
    {
      status: noticias.length ? 200 : 503,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
