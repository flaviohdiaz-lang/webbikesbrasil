import { auth } from "@clerk/nextjs/server";
import {
  createSupabaseAdmin,
  ANUNCIOS_STORAGE_BUCKET,
} from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { userId } = await auth();
  if (!userId)
    return Response.json({ error: "Entre na sua conta." }, { status: 401 });
  const { id } = await params;
  try {
    const db = createSupabaseAdmin();
    const { data, error } = await db
      .from("anuncios")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("foto_url,foto_url2,foto_url3")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return Response.json({ error: "Anúncio indisponível." }, { status: 404 });
    const bucket = db.storage.from(ANUNCIOS_STORAGE_BUCKET);
    const prefix = bucket.getPublicUrl("").data.publicUrl;
    const paths = [data.foto_url, data.foto_url2, data.foto_url3]
      .filter((url) => url?.startsWith(prefix))
      .map((url) => url.slice(prefix.length))
      .filter((path) => /^[\w.-]+$/.test(path));
    if (paths.length) {
      const { error: storageError } = await bucket.remove(paths);
      if (storageError) {
        console.error("[anuncios/fotos]", storageError);
        return Response.json({
          warning: "Anúncio excluído. A remoção das fotos precisa de suporte.",
        });
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[anuncios/delete]", error);
    return Response.json(
      { error: "Erro ao excluir anúncio. Atualize e tente novamente." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const { userId } = await auth();
  if (!userId)
    return Response.json({ error: "Entre na sua conta." }, { status: 401 });
  const { id } = await params;
  const value = (await request.json().catch(() => null))?.preco;
  if (typeof value !== "number" || !/^\d{1,9}(\.\d{1,2})?$/.test(String(value)))
    return Response.json({ error: "Preço inválido." }, { status: 400 });
  try {
    const { data, error } = await createSupabaseAdmin()
      .from("anuncios")
      .update({ preco: value })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return Response.json({ error: "Anúncio indisponível." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[anuncios/update]", error);
    return Response.json(
      { error: "Erro ao alterar o preço." },
      { status: 500 },
    );
  }
}
