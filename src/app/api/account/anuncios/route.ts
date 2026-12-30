import { auth } from "@clerk/nextjs/server";
import { fetchAnuncios } from "@/lib/supabase/anuncios";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId)
    return Response.json(
      { error: "Entre para ver seus anúncios." },
      { status: 401 },
    );
  const params = new URLSearchParams({
    pagina: new URL(request.url).searchParams.get("pagina") ?? "1",
  });
  try {
    return Response.json(await fetchAnuncios(params, 24, userId), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[account/anuncios]", error);
    return Response.json(
      { error: "Não foi possível carregar seus anúncios." },
      { status: 503 },
    );
  }
}
