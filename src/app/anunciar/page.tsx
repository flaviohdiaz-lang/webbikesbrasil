import AnunciarForm from "@/components/AnunciarForm";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata = { title: "Criar anúncio — Web Bikes Brasil" };

export default async function AnunciarPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=%2Fanunciar");
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Criar anúncio
      </h1>
      <AnunciarForm />
    </main>
  );
}
