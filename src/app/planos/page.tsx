import { isCheckoutEnabled } from "@/lib/mercadopago";
import PlanosContent from "@/components/PlanosContent";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Planos — Web Bikes Brasil",
  description: "Opções para vender no Web Bikes Brasil.",
};

export default function PlanosPage() {
  const enabled = isCheckoutEnabled();
  return (
    <main className="wrap py-12">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Planos e pagamentos
      </h1>
      {enabled ? (
        <Suspense fallback={<p>Carregando planos...</p>}>
          <PlanosContent />
        </Suspense>
      ) : (
        <section className="rounded-2xl bg-emerald-950 p-8 text-white sm:p-12">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-yellow-300">
            Em breve
          </p>
          <h2 className="text-2xl font-bold">Planos para vendedores</h2>
          <p className="mt-3 max-w-xl text-emerald-50">
            Você já pode publicar seu anúncio sem contratar um plano. As opções
            pagas ainda estão em preparação.
          </p>
          <Link
            className="mt-6 inline-block rounded-xl bg-yellow-300 px-5 py-3 font-bold text-emerald-950 hover:bg-yellow-200"
            href="/anunciar"
          >
            Criar anúncio
          </Link>
        </section>
      )}
    </main>
  );
}
