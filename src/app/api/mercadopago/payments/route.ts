import { auth } from "@clerk/nextjs/server";
import { isCheckoutEnabled } from "@/lib/mercadopago";
import { createPaymentFromBrick } from "@/lib/mercadopago-payment";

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
  if (
    typeof body?.preferenceId !== "string" ||
    !/^[a-zA-Z0-9_-]{1,120}$/.test(body.preferenceId) ||
    !body.formData
  ) {
    return Response.json(
      { error: "Dados de pagamento inválidos." },
      { status: 400 },
    );
  }
  try {
    const result = await createPaymentFromBrick(body, userId);
    if (!result) {
      return Response.json(
        { error: "Confira o plano e os dados de pagamento." },
        { status: 400 },
      );
    }
    return Response.json(result);
  } catch {
    return Response.json(
      {
        error:
          "Não foi possível confirmar a operação. Consulte o Mercado Pago antes de tentar novamente.",
      },
      { status: 502 },
    );
  }
}
