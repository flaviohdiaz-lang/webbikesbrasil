import { SignIn } from "@clerk/nextjs";
import AuthPage from "@/components/AuthPage";

export const metadata = {
  title: "Entrar — Web Bikes Brasil",
  description: "Faça login na sua conta Web Bikes Brasil.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const target = (await searchParams).redirect_url;
  const selling = target === "/anunciar";
  const next = selling
    ? "/anunciar"
    : target === "/planos"
      ? "/planos"
      : "/minha-conta";
  return (
    <AuthPage selling={selling} signup={false}>
      <SignIn
        routing="path"
        path="/sign-in"
        fallbackRedirectUrl={next}
        signUpFallbackRedirectUrl={next}
        appearance={{
          elements: {
            rootBox: "max-w-full",
            cardBox: "max-w-full",
            footerAction: "hidden",
          },
        }}
      />
    </AuthPage>
  );
}
