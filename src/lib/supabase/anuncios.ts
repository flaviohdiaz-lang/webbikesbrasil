import { readSpecs } from "@/lib/specs";
import { distanciaEmKm } from "@/lib/geocoding";
import { createSupabaseAdmin, type AnuncioRow } from "@/lib/supabase/server";

export type Anuncio = AnuncioRow & { id: string; created_at: string };
export type Resumo = Pick<
  Anuncio,
  | "id"
  | "created_at"
  | "titulo"
  | "categoria"
  | "subcategoria"
  | "preco"
  | "cidade"
  | "estado"
  | "foto_url"
> & { distanciaKm?: number; specs?: Record<string, string> };
export type Resultados = {
  anuncios: Resumo[];
  total: number;
  pagina: number;
  paginas: number;
  parcial: boolean;
};

const campos =
  "id, created_at, titulo, categoria, subcategoria, preco, cidade, estado, foto_url";

function numero(params: URLSearchParams, chave: string) {
  const valor = params.get(chave)?.trim();
  return valor && Number.isFinite(Number(valor)) ? Number(valor) : undefined;
}

export async function fetchAnuncios(
  params = new URLSearchParams(),
  tamanho = 24,
  userId?: string,
): Promise<Resultados> {
  const supabase = createSupabaseAdmin();
  const pagina = Math.min(
    100000,
    Math.max(1, Math.trunc(numero(params, "pagina") ?? 1)),
  );
  const inicio = (pagina - 1) * tamanho;
  const ordem = params.get("ordenar");
  const lat = numero(params, "origemLat");
  const lng = numero(params, "origemLng");
  const origem =
    lat !== undefined && lng !== undefined
      ? { latitude: lat, longitude: lng }
      : null;
  const proximidade = origem && ordem === "distancia";
  let query = supabase
    .from("anuncios")
    .select(`${campos}, descricao, latitude, longitude`, { count: "exact" });
  if (userId) query = query.eq("user_id", userId);
  const ids = params.get("ids");
  if (ids !== null) {
    const favoritos = ids
      .split(",")
      .filter((id) => /^[\w-]{1,64}$/.test(id))
      .slice(0, 60);
    if (!favoritos.length)
      return { anuncios: [], total: 0, pagina: 1, paginas: 0, parcial: false };
    query = query.in("id", favoritos);
  }
  for (const key of ["categoria", "subcategoria", "estado"]) {
    const value = params.get(key)?.trim().slice(0, 100);
    if (value) query = query.eq(key, value);
  }
  for (const [chave, coluna] of [
    ["busca", "titulo"],
    ["cidade", "cidade"],
  ]) {
    const value = params.get(chave)?.trim().slice(0, 100);
    if (!value) continue;
    // Encontre "Shimano XTR" mesmo em títulos como "XTR M9200 Shimano".
    const termos =
      chave === "busca" ? value.split(/\s+/).slice(0, 10) : [value];
    for (const termo of new Set(termos)) {
      query = query.ilike(
        coluna,
        "%" + termo.replace(/[\\%_*]/g, "\\$&") + "%",
      );
    }
  }
  const min = numero(params, "precoMin"),
    max = numero(params, "precoMax");
  if (min !== undefined) query = query.gte("preco", min);
  if (max !== undefined) query = query.lte("preco", max);
  if (ordem === "menor_preco" || ordem === "maior_preco")
    query = query.order("preco", { ascending: ordem === "menor_preco" });
  query = query.order("created_at", { ascending: false }).order("id");
  // Distância é calculada sobre o conjunto antes da paginação.
  const { data, count, error } = await (proximidade
    ? query.limit(1000)
    : query.range(inicio, inicio + tamanho - 1));
  if (error) throw error;
  const anuncios: Resumo[] = (data ?? []).map(
    ({ latitude, longitude, descricao, ...base }) => {
      const specs = readSpecs(descricao ?? "").specs;
      const card = {
        ...base,
        specs:
          ids !== null
            ? specs
            : {
                Condição: specs["Condição"],
                "Tamanho do quadro": specs["Tamanho do quadro"],
                Velocidades: specs.Velocidades,
                Curso: specs.Curso,
                Aro: specs.Aro,
                Bateria: specs.Bateria,
              },
      };
      if (!origem || latitude == null || longitude == null) return card;
      return {
        ...card,
        distanciaKm: distanciaEmKm(origem, { latitude, longitude }),
      };
    },
  );
  if (proximidade)
    anuncios.sort(
      (a, b) => (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity),
    );
  const total = proximidade ? anuncios.length : (count ?? anuncios.length);
  return {
    anuncios: proximidade ? anuncios.slice(inicio, inicio + tamanho) : anuncios,
    total,
    pagina,
    paginas: Math.ceil(total / tamanho),
    parcial: !!proximidade && (count ?? 0) > total,
  };
}

export async function fetchAnuncioById(id: string): Promise<Anuncio | null> {
  if (!/^[\w-]{1,64}$/.test(id)) return null;
  const { data, error } = await createSupabaseAdmin()
    .from("anuncios")
    .select(
      `${campos}, descricao, foto_url2, foto_url3, whatsapp, latitude, longitude`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function getAnuncioPhotos(anuncio: Anuncio): string[] {
  return [anuncio.foto_url, anuncio.foto_url2, anuncio.foto_url3].filter(
    (url): url is string => Boolean(url),
  );
}
