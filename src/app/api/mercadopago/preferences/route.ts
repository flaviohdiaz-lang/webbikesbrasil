import { auth } from "@clerk/nextjs/server";
import { getPlanById } from "@/data/plans";
import { createPaymentPreference, isCheckoutEnabled } from "@/lib/mercadopago";

export async function POST(request: Request) {
  if (!isCheckoutEnabled()) {
    return Response.json(
      { error: "Planos pagos indisponíveis." },
      { status: 503 },
    );
  }
  const { userId } = await auth();
  if (!userId) {
    return Response.json(
      { error: "Entre na sua conta para continuar." },
      { status: 401 },
    );
  }
  const body = await request.json().catch(() => null);
  const plan = getPlanById(body?.planId);
  if (!plan) {
    return Response.json({ error: "Plano inválido." }, { status: 400 });
  }
  try {
    return Response.json(await createPaymentPreference(plan, userId));
  } catch {
    return Response.json(
      { error: "Não foi possível iniciar o pagamento." },
      { status: 502 },
    );
  }
}
