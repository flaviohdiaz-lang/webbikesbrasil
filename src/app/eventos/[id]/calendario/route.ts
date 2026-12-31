import { agenda } from "@/data/agenda";
import { calendario } from "@/lib/calendario";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const prova = agenda.find((p) => p.id === id);
  if (!prova) return new Response("Prova não encontrada.", { status: 404 });
  return new Response(calendario(prova), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + prova.id + '.ics"',
    },
  });
}
