import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  ANUNCIOS_STORAGE_BUCKET,
  createSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const runtime = "nodejs";

function extrairCaminhoDoArquivo(url: string | null): string | null {
  if (!url) return null;
  const marcador = `/storage/v1/object/public/${ANUNCIOS_STORAGE_BUCKET}/`;
  const indice = url.indexOf(marcador);
  if (indice === -1) return null;
  return url.slice(indice + marcador.length);
}

export async function POST() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    if (!isSupabaseConfigured())
      return NextResponse.json(
        { error: "Serviço indisponível." },
        { status: 503 },
      );
    const supabase = createSupabaseAdmin();

    // Busca os anúncios do usuário para apagar também as fotos no Storage.
    const { data: anuncios, error: buscaError } = await supabase
      .from("anuncios")
      .select("id, foto_url, foto_url2, foto_url3")
      .eq("user_id", userId);

    if (buscaError) {
      throw buscaError;
    }

    if (anuncios && anuncios.length > 0) {
      const caminhos = anuncios
        .flatMap((anuncio) => [
          extrairCaminhoDoArquivo(anuncio.foto_url),
          extrairCaminhoDoArquivo(anuncio.foto_url2),
          extrairCaminhoDoArquivo(anuncio.foto_url3),
        ])
        .filter((caminho): caminho is string => Boolean(caminho));

      if (caminhos.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(ANUNCIOS_STORAGE_BUCKET)
          .remove(caminhos);

        if (storageError) {
          throw storageError;
        }
      }

      const { error: deleteError } = await supabase
        .from("anuncios")
        .delete()
        .eq("user_id", userId);

      if (deleteError) {
        console.error(
          "[api/account/delete] Erro ao excluir anúncios:",
          deleteError,
        );
        return NextResponse.json(
          { error: "Erro ao excluir os anúncios da conta." },
          { status: 500 },
        );
      }
    }

    const client = await clerkClient();
    await client.users.deleteUser(userId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/account/delete]", error);
    return NextResponse.json(
      {
        error:
          "Não foi possível concluir a exclusão. Tente de novo ou contate o suporte.",
      },
      { status: 500 },
    );
  }
}
