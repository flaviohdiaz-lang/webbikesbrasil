import { Payment, Preference } from "mercadopago";
import { getPlanById } from "@/data/plans";
import type { PaymentCreateRequest } from "mercadopago/dist/clients/payment/create/types";
import { getMercadoPagoClient } from "@/lib/mercadopago";
import { extractPixPaymentDetails } from "@/lib/mercadopago-pix";

type BrickPaymentPayload = {
  preferenceId: string;
  formData?: Record<string, unknown>;
  paymentType?: string;
  selectedPaymentMethod?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function normalizeBrickPayload(payload: BrickPaymentPayload) {
  const innerFormData = asRecord(payload.formData);
  const raw: Record<string, unknown> = innerFormData ?? {
    ...payload,
  };

  const transactionAmount = Number(
    raw.transaction_amount ?? raw.transactionAmount,
  );
  const paymentMethodId = String(
    raw.payment_method_id ?? raw.paymentMethodId ?? "",
  ).toLowerCase();

  const payerRaw = asRecord(raw.payer) ?? {};
  const identificationRaw = asRecord(payerRaw.identification) ?? {};

  const payer: PaymentCreateRequest["payer"] = {
    email: String(payerRaw.email ?? ""),
    first_name: payerRaw.first_name
      ? String(payerRaw.first_name)
      : payerRaw.firstName
        ? String(payerRaw.firstName)
        : undefined,
    last_name: payerRaw.last_name
      ? String(payerRaw.last_name)
      : payerRaw.lastName
        ? String(payerRaw.lastName)
        : undefined,
    identification:
      identificationRaw.type && identificationRaw.number
        ? {
            type: String(identificationRaw.type),
            number: String(identificationRaw.number).replace(/\D/g, ""),
          }
        : undefined,
  };

  const body: PaymentCreateRequest = {
    transaction_amount: transactionAmount,
    payment_method_id: paymentMethodId,
    payer,
    statement_descriptor: "WEB BIKES BR",
  };

  if (raw.token) body.token = String(raw.token);
  if (raw.installments) body.installments = Number(raw.installments);
  if (raw.issuer_id) body.issuer_id = Number(raw.issuer_id);
  if (raw.issuer) body.issuer_id = Number(raw.issuer);

  return body;
}

export async function createPaymentFromBrick(
  payload: BrickPaymentPayload,
  userId: string,
) {
  const body = normalizeBrickPayload(payload);
  if (!body.payment_method_id || !body.payer?.email) return null;

  const client = getMercadoPagoClient();
  const preference = await new Preference(client).get({
    preferenceId: payload.preferenceId,
  });
  const plan = getPlanById(preference.metadata?.plan_id);
  const reference = preference.external_reference;
  const item = preference.items?.[0];
  if (
    !reference ||
    !plan ||
    preference.metadata?.user_id !== userId ||
    item?.id !== plan.id ||
    Number(item.unit_price) !== plan.price ||
    body.transaction_amount !== plan.price
  )
    return null;

  body.description = "Web Bikes Brasil — " + plan.name;
  body.transaction_amount = plan.price;
  body.external_reference = reference;
  body.metadata = {
    plan_id: plan.id,
    user_id: userId,
    preference_id: payload.preferenceId,
  };
  const paymentClient = new Payment(client);

  const payment = await paymentClient.create({
    body,
    requestOptions: { idempotencyKey: reference },
  });

  if (!payment.id) throw new Error("Pagamento sem identificador.");
  const pix = extractPixPaymentDetails(payment);

  return {
    paymentId: String(payment.id),
    status: payment.status,
    statusDetail: payment.status_detail,
    pix,
  };
}
