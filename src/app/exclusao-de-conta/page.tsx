import NavbarLogo from "@/components/NavbarLogo";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Exclusão de Conta — Web Bikes Brasil",
  description:
    "Saiba como excluir sua conta e seus dados do Web Bikes Brasil.",
};

export default function ExclusaoDeContaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <NavbarLogo />

      <header className="border-b border-gray-200 bg-white px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="text-sm font-medium text-emerald-900 transition hover:text-emerald-700"
          >
            ← Voltar ao início
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-emerald-900 sm:text-4xl">
            Exclusão de Conta e Dados
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Como excluir sua conta do Web Bikes Brasil
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <article className="rounded-2xl border border-gray-200 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
            WebBikesBrasil
          </p>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-emerald-900">
              Como excluir sua conta
            </h2>
            <p className="mt-3 leading-relaxed text-gray-700">
              Se você tem uma conta no Web Bikes Brasil (site ou aplicativo) e
              deseja excluí-la, siga os passos abaixo:
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-6 text-gray-700">
              <li className="leading-relaxed">
                Faça login na sua conta em{" "}
                <a
                  href="https://webbikesbrasil.com/minha-conta"
                  className="font-medium text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
                >
                  webbikesbrasil.com/minha-conta
                </a>
                .
              </li>
              <li className="leading-relaxed">
                Role até o final da página e clique em{" "}
                <strong>&quot;Quero excluir minha conta&quot;</strong>.
              </li>
              <li className="leading-relaxed">
                Digite <strong>EXCLUIR</strong> no campo de confirmação e
                clique em <strong>&quot;Excluir conta definitivamente&quot;</strong>.
              </li>
            </ol>
            <p className="mt-4 leading-relaxed text-gray-700">
              A exclusão é processada imediatamente e não pode ser desfeita.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-emerald-900">
              Quais dados são excluídos
            </h2>
            <p className="mt-3 leading-relaxed text-gray-700">
              Ao excluir sua conta, removemos permanentemente:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
              <li className="leading-relaxed">
                Seus dados de login e perfil (nome, e-mail, telefone de
                contato);
              </li>
              <li className="leading-relaxed">
                Todos os anúncios que você publicou no site;
              </li>
              <li className="leading-relaxed">
                Todas as fotos enviadas junto aos seus anúncios.
              </li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-emerald-900">
              Dados que podemos manter
            </h2>
            <p className="mt-3 leading-relaxed text-gray-700">
              Por exigência da legislação brasileira (como normas fiscais e o
              Marco Civil da Internet), podemos manter por um período
              adicional registros de transações de pagamento processadas
              através do Mercado Pago, mesmo após a exclusão da conta. Esses
              registros são mantidos apenas pelo tempo exigido por lei e não
              são mais associados a um perfil ativo no site.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-emerald-900">
              Precisa de ajuda?
            </h2>
            <p className="mt-3 leading-relaxed text-gray-700">
              Se você tiver dificuldades para excluir sua conta pelo site,
              entre em contato pelo e-mail{" "}
              <a
                href="mailto:flaviohdiaz@gmail.com"
                className="font-medium text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
              >
                flaviohdiaz@gmail.com
              </a>{" "}
              informando o e-mail cadastrado na sua conta do Web Bikes Brasil.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
