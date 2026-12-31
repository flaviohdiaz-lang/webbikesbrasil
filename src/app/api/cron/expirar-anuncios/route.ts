import { NextResponse } from "next/server";
import {
  ANUNCIOS_STORAGE_BUCKET,
  createSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Depois de quantos dias um anúncio é removido automaticamente.
const DIAS_PARA_EXPIRAR = 30;

function extrairCaminhoDoArquivo(url: string | null): string | null {
  if (!url) return null;
  const marcador = `/storage/v1/object/public/${ANUNCIOS_STORAGE_BUCKET}/`;
  const indice = url.indexOf(marcador);
  if (indice === -1) return null;
  return url.slice(indice + marcador.length);
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET não configurado no servidor." },
      { status: 500 },
    );
  }

  const authHeader = request.headers.get("authorization");
  const autorizado = authHeader === `Bearer ${secret}`;

  if (!autorizado) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase não configurado." },
      { status: 503 },
    );
  }

  const supabase = createSupabaseAdmin();

  const limite = new Date();
  limite.setDate(limite.getDate() - DIAS_PARA_EXPIRAR);

  const { data: expirados, error } = await supabase
    .from("anuncios")
    .select("id, titulo, foto_url, foto_url2, foto_url3, created_at")
    .lt("created_at", limite.toISOString());

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!expirados || expirados.length === 0) {
    return NextResponse.json({
      removidos: 0,
      mensagem: "Nenhum anúncio com mais de 30 dias encontrado.",
    });
  }

  const caminhosDeArquivos = expirados
    .flatMap((anuncio) => [
      extrairCaminhoDoArquivo(anuncio.foto_url),
      extrairCaminhoDoArquivo(anuncio.foto_url2),
      extrairCaminhoDoArquivo(anuncio.foto_url3),
    ])
    .filter((caminho): caminho is string => Boolean(caminho));

  if (caminhosDeArquivos.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(ANUNCIOS_STORAGE_BUCKET)
      .remove(caminhosDeArquivos);

    if (storageError) {
      console.error(
        "[cron/expirar-anuncios] Falha ao remover fotos:",
        storageError.message,
      );
      return NextResponse.json(
        { error: "Erro ao remover fotos." },
        { status: 503 },
      );
    }
  }

  const ids = expirados.map((anuncio) => anuncio.id);

  const { error: deleteError } = await supabase
    .from("anuncios")
    .delete()
    .in("id", ids);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({
    removidos: ids.length,
    anuncios: expirados.map((anuncio) => ({
      id: anuncio.id,
      titulo: anuncio.titulo,
      publicadoEm: anuncio.created_at,
    })),
  });
}
