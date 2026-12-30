import { SignUp } from "@clerk/nextjs";
import AuthPage from "@/components/AuthPage";

export const metadata = {
  title: "Criar conta — Web Bikes Brasil",
  description: "Crie sua conta no Web Bikes Brasil.",
};

export default async function SignUpPage({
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
    <AuthPage selling={selling} signup={true}>
      <SignUp
        routing="path"
        path="/sign-up"
        fallbackRedirectUrl={next}
        signInFallbackRedirectUrl={next}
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
