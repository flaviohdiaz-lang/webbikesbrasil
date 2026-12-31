import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as payment } from "@/app/api/mercadopago/payments/route";
import { POST as preference } from "@/app/api/mercadopago/preferences/route";
import { avulsoPlan } from "@/data/plans";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  charge: vi.fn(),
}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("mercadopago", () => ({
  MercadoPagoConfig: class {},
  Preference: class {
    get = mocks.get;
    create = mocks.create;
  },
  Payment: class {
    create = mocks.charge;
  },
}));

const request = (body: unknown) =>
  new Request("http://localhost/", {
    method: "POST",
    body: JSON.stringify(body),
  });
const order = {
  external_reference: "pedido-1",
  items: [{ id: avulsoPlan.id, unit_price: avulsoPlan.price }],
  metadata: { user_id: "seller", plan_id: avulsoPlan.id },
};
const form = (amount = avulsoPlan.price) =>
  request({
    preferenceId: "pref-1",
    formData: {
      payer: { email: "teste@example.com" },
      payment_method_id: "pix",
      transaction_amount: amount,
    },
  });
beforeEach(() => {
  vi.stubEnv("ENABLE_CHECKOUT", "true");
  vi.stubEnv("MP_ACCESS_TOKEN", "fake");
  vi.stubEnv("NEXT_PUBLIC_MP_PUBLIC_KEY", "fake");
  mocks.auth.mockResolvedValue({ userId: "seller" });
  mocks.get.mockResolvedValue(order);
  mocks.create.mockResolvedValue({ id: "pref-1" });
  mocks.charge.mockResolvedValue({ id: 42, status: "pending" });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("mantém as duas rotas fechadas sem ativação explícita", async () => {
  vi.stubEnv("ENABLE_CHECKOUT", undefined);
  expect((await preference(request({ planId: "avulso" }))).status).toBe(503);
  expect((await payment(form())).status).toBe(503);
  expect(mocks.charge).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it("exige sessão antes de acessar o Mercado Pago", async () => {
  mocks.auth.mockResolvedValue({ userId: null });
  expect((await preference(request({ planId: "avulso" }))).status).toBe(401);
  expect((await payment(form())).status).toBe(401);
  expect(mocks.get).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it("usa o vendedor da sessão e o valor do catálogo", async () => {
  expect(
    (
      await preference(
        request({ planId: avulsoPlan.id, amount: 1, userId: "outro" }),
      )
    ).status,
  ).toBe(200);
  const { body } = mocks.create.mock.calls[0][0];
  expect(body.metadata).toMatchObject(order.metadata);
  expect(body.items[0].unit_price).toBe(avulsoPlan.price);
});

it("não processa valores divergentes nem pedidos de outro vendedor", async () => {
  expect((await payment(form(1))).status).toBe(400);
  mocks.auth.mockResolvedValue({ userId: "outro" });
  expect((await payment(form())).status).toBe(400);
  expect(mocks.charge).not.toHaveBeenCalled();
});

it("reutiliza a referência da preferência na nova tentativa de pagamento", async () => {
  for (let i = 0; i < 2; i++) {
    expect((await payment(form())).status).toBe(200);
    const { body, requestOptions } = mocks.charge.mock.calls[i][0];
    expect(body.metadata).toMatchObject(order.metadata);
    expect(body.transaction_amount).toBe(avulsoPlan.price);
    expect(requestOptions.idempotencyKey).toBe(order.external_reference);
  }
});
