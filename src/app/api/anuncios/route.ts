import sharp from "sharp";
import { fetchAnuncios } from "@/lib/supabase/anuncios";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  brazilianStates,
  hasSubcategories,
  isValidSubcategory,
  listingTypes,
  type ListingType,
} from "@/data/listing-form";
import { sendAnuncioPublicadoEmail } from "@/lib/emails/send";
import { geocodificarEndereco } from "@/lib/geocoding";
import { isValidBrazilianPhone, parseBrazilianPhone } from "@/lib/phone";
import {
  ANUNCIOS_STORAGE_BUCKET,
  createSupabaseAdmin,
  isSupabaseConfigured,
  type AnuncioRow,
} from "@/lib/supabase/server";

export const runtime = "nodejs";

const validTypes = new Set<string>(listingTypes);

const MAX_PHOTOS = 3;
const MAX_PHOTO_SIZE = Math.floor(1.2 * 1024 * 1024);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const result = await fetchAnuncios(params, params.has("ids") ? 60 : 24);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[anuncios/GET]", error);
    return NextResponse.json(
      { error: "Não foi possível buscar anúncios." },
      { status: 503 },
    );
  }
}

async function preparePhoto(file: File) {
  if (
    !/^image\/(jpe?g|png|webp)$/.test(file.type) ||
    file.size > MAX_PHOTO_SIZE
  )
    return null;
  try {
    const image = sharp(await file.arrayBuffer(), {
      limitInputPixels: 50000000,
    });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format)) return null;
    return await image
      .rotate()
      .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId)
    return NextResponse.json(
      { error: "Entre para publicar." },
      { status: 401 },
    );
  const uploaded: string[] = [];
  let saved = false;
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Publicação temporariamente indisponível." },
        { status: 503 },
      );
    }

    if (Number(request.headers.get("content-length")) > 4 * 1024 * 1024)
      return NextResponse.json(
        { error: "Reduza o tamanho das fotos." },
        { status: 413 },
      );
    const formData = await request.formData().catch(() => null);
    if (!formData)
      return NextResponse.json(
        { error: "Formulário inválido." },
        { status: 400 },
      );

    const titulo = String(formData.get("titulo") ?? "").trim();
    const categoria = String(formData.get("categoria") ?? "").trim();
    const subcategoriaRaw = String(formData.get("subcategoria") ?? "").trim();
    const descricao = String(formData.get("descricao") ?? "").trim();
    const precoRaw = String(formData.get("preco") ?? "").trim();
    const cidade = String(formData.get("cidade") ?? "").trim();
    const estado = String(formData.get("estado") ?? "")
      .trim()
      .toUpperCase();
    const whatsappRaw = String(formData.get("whatsapp") ?? "").trim();
    const fotos = formData
      .getAll("fotos")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (
      !titulo ||
      !categoria ||
      !descricao ||
      !precoRaw ||
      !cidade ||
      !estado ||
      !whatsappRaw
    ) {
      return NextResponse.json(
        { error: "Preencha todos os campos obrigatórios." },
        { status: 400 },
      );
    }

    if (
      titulo.length > 140 ||
      descricao.length > 5000 ||
      cidade.length > 100 ||
      !brazilianStates.some((item) => item.uf === estado)
    ) {
      return NextResponse.json(
        { error: "Confira título, descrição, cidade e estado." },
        { status: 400 },
      );
    }
    const whatsapp = parseBrazilianPhone(whatsappRaw);
    if (!isValidBrazilianPhone(whatsapp)) {
      return NextResponse.json(
        { error: "Informe um WhatsApp válido com DDD. Ex.: (19) 99999-9999" },
        { status: 400 },
      );
    }

    if (!validTypes.has(categoria)) {
      return NextResponse.json(
        { error: "Tipo de anúncio inválido." },
        { status: 400 },
      );
    }

    const tipo = categoria as ListingType;
    const subcategoria = subcategoriaRaw || null;

    if (hasSubcategories(tipo)) {
      if (!subcategoria) {
        return NextResponse.json(
          { error: "Selecione uma subcategoria." },
          { status: 400 },
        );
      }

      if (!isValidSubcategory(tipo, subcategoria)) {
        return NextResponse.json(
          { error: "Subcategoria inválida." },
          { status: 400 },
        );
      }
    }

    const preco = Number(precoRaw);
    if (!hasSubcategories(tipo) && subcategoria)
      return NextResponse.json(
        { error: "Subcategoria inválida." },
        { status: 400 },
      );
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(precoRaw)) {
      return NextResponse.json({ error: "Preço inválido." }, { status: 400 });
    }

    if (
      fotos.length > MAX_PHOTOS ||
      fotos.length !== formData.getAll("fotos").length
    ) {
      return NextResponse.json(
        { error: `Envie no máximo ${MAX_PHOTOS} fotos.` },
        { status: 400 },
      );
    }

    const storage = createSupabaseAdmin().storage.from(ANUNCIOS_STORAGE_BUCKET);
    const urls: string[] = [];
    for (const file of fotos) {
      const content = await preparePhoto(file);
      if (!content)
        return NextResponse.json(
          {
            error:
              "Confira se as fotos são JPG, PNG ou WebP válidas, de até 1,2 MB após compressão.",
          },
          { status: 400 },
        );
      const path = crypto.randomUUID() + ".webp";
      const { error } = await storage.upload(path, content, {
        contentType: "image/webp",
        upsert: false,
      });
      if (error) throw error;
      uploaded.push(path);
      urls.push(storage.getPublicUrl(path).data.publicUrl);
    }
    const [fotoUrl = null, fotoUrl2 = null, fotoUrl3 = null] = urls;
    // Calcula a localização (latitude/longitude) a partir da cidade e estado
    // informados, para permitir a busca "perto de mim" depois. Se o serviço
    // de geolocalização falhar por qualquer motivo, o anúncio ainda assim é
    // publicado normalmente, só sem aparecer na busca por proximidade.
    const coordenadas = await geocodificarEndereco(
      `${cidade}, ${estado}, Brasil`,
    );

    const row: AnuncioRow = {
      titulo,
      categoria: tipo,
      subcategoria,
      descricao,
      preco,
      cidade,
      estado,
      foto_url: fotoUrl,
      foto_url2: fotoUrl2,
      foto_url3: fotoUrl3,
      whatsapp,
      latitude: coordenadas?.latitude ?? null,
      longitude: coordenadas?.longitude ?? null,
      user_id: userId,
    };

    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("anuncios")
      .insert(row)
      .select("id")
      .single();

    if (error) throw error;
    saved = true;
    if (!data?.id) {
      return NextResponse.json(
        { error: "Anúncio salvo, mas o servidor não retornou o ID." },
        { status: 500 },
      );
    }

    try {
      const user = await currentUser();
      const email =
        user?.primaryEmailAddress?.emailAddress ??
        user?.emailAddresses?.[0]?.emailAddress;

      if (email) {
        await sendAnuncioPublicadoEmail({
          to: email,
          firstName: user?.firstName,
          anuncioId: data.id,
          titulo,
          preco,
          fotoUrl: fotoUrl,
        });
      }
    } catch (emailError) {
      console.error(
        "[api/anuncios] Falha ao enviar e-mail de confirmação:",
        emailError,
      );
    }

    return NextResponse.json(
      { id: data.id, message: "Anúncio publicado com sucesso!" },
      { status: 201 },
    );
  } catch (error) {
    console.error("[api/anuncios]", error);
    return NextResponse.json(
      {
        error:
          "Não foi possível publicar o anúncio. Confira os dados e tente novamente.",
      },
      { status: 500 },
    );
  } finally {
    if (!saved && uploaded.length) {
      try {
        const { error } = await createSupabaseAdmin()
          .storage.from(ANUNCIOS_STORAGE_BUCKET)
          .remove(uploaded);
        if (error) console.error("[anuncios/limpeza]", error);
      } catch (error) {
        console.error("[anuncios/limpeza]", error);
      }
    }
  }
}
