import useSWR from "swr";
import type { Resultados } from "@/lib/supabase/anuncios";

export function useAnuncios(params: string | null) {
  return useSWR<Resultados>(
    params === null ? null : "/api/anuncios?" + params,
    async (url: string) => {
      const response = await fetch(url);
      if (!response.ok)
        throw new Error("Não foi possível carregar os anúncios.");
      return response.json();
    },
  );
}
