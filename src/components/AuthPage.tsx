import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

export default function AuthPage({
  children,
  selling,
  signup,
}: {
  children: React.ReactNode;
  selling: boolean;
  signup: boolean;
}) {
  return (
    <main className="wrap py-6 lg:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-cobalt"
      >
        <ArrowLeft size={17} />
        Voltar ao início
      </Link>
      <div className="mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-6 text-white lg:min-h-[540px] lg:p-12">
          <div className="absolute inset-0 -z-10 hidden lg:block">
            <Image
              src="/mtb.webp"
              alt=""
              fill
              className="object-cover"
              sizes="600px"
            />
            <div className="absolute inset-0 bg-linear-to-b from-ink via-ink/75 to-ink/10" />
          </div>
          <span className="mb-4 block h-1 w-10 -skew-x-30 bg-signal" />
          <h1 className="max-w-md text-2xl leading-tight font-extrabold tracking-tight lg:text-4xl">
            {selling
              ? "Entre para anunciar"
              : signup
                ? "Crie sua conta"
                : "Acesse sua conta"}
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-100 lg:text-base">
            {selling
              ? "Após entrar ou criar uma conta, você voltará ao formulário de anúncio."
              : "Gerencie seus anúncios, atualize os preços e edite seu perfil."}
          </p>
        </section>
        <section className="flex min-w-0 flex-col items-center gap-6">
          {children}
          <Link
            className="text-sm font-bold text-cobalt hover:underline"
            href={
              (signup ? "/sign-in" : "/sign-up") +
              (selling ? "?redirect_url=%2Fanunciar" : "")
            }
          >
            {signup
              ? "Já tenho conta. Entrar"
              : "Primeira vez aqui? Criar conta"}
          </Link>
        </section>
      </div>
    </main>
  );
}
