import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { Webhook } from "svix";
import sharp from "sharp";
import { POST as publicar, GET as buscar } from "@/app/api/anuncios/route";
import { PATCH, DELETE } from "@/app/api/anuncios/[id]/route";
import { GET as meus } from "@/app/api/account/anuncios/route";
import { POST as excluirConta } from "@/app/api/account/delete/route";
import { POST as webhook } from "@/app/api/webhooks/clerk/route";

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  deleteUser: vi.fn(),
  configured: vi.fn(),
  fetch: vi.fn(),
  database: vi.fn(),
  welcome: vi.fn(),
  confirmation: vi.fn(),
}));
vi.mock("@clerk/nextjs/server", () => ({
  auth: mocks.session,
  currentUser: async () => ({
    primaryEmailAddress: { emailAddress: "teste@example.org" },
  }),
  clerkClient: async () => ({ users: { deleteUser: mocks.deleteUser } }),
}));
vi.mock("@/lib/supabase/server", () => ({
  ANUNCIOS_STORAGE_BUCKET: "anuncios",
  createSupabaseAdmin: mocks.database,
  isSupabaseConfigured: mocks.configured,
}));
vi.mock("@/lib/geocoding", () => ({ geocodificarEndereco: async () => null }));
vi.mock("@/lib/supabase/anuncios", () => ({ fetchAnuncios: mocks.fetch }));
vi.mock("@/lib/emails/send", () => ({
  sendAnuncioPublicadoEmail: mocks.confirmation,
  sendWelcomeEmail: mocks.welcome,
}));

const prefix = "https://teste.invalid/storage/v1/object/public/anuncios/";
const userId = "vendedor";
const url = "https://teste.invalid/api/anuncios";
const context = { params: Promise.resolve({ id: "item" }) };
const anuncio = {
  titulo: "Amflow PX",
  categoria: "Bicicletas Elétricas",
  subcategoria: "Mountain Bike Elétrica (e-MTB)",
  preco: "46900.99",
  descricao: "Modelo de teste",
  cidade: "  Campinas ",
  estado: "sp",
  whatsapp: "+55 (55) 99999-8888",
};

const table = {
  insert: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  single: vi.fn(),
  maybeSingle: vi.fn(),
};
const bucket = {
  upload: vi.fn(),
  remove: vi.fn(),
  getPublicUrl: (path: string) => ({ data: { publicUrl: prefix + path } }),
};

function criar(campos: Record<string, string> = {}, fotos: File[] = []) {
  const body = new FormData();
  for (const [key, value] of Object.entries({ ...anuncio, ...campos }))
    body.append(key, value);
  for (const foto of fotos) body.append("fotos", foto);
  return publicar(new Request(url, { method: "POST", body }));
}

async function foto() {
  const bytes = await sharp({
    create: { width: 8, height: 4, channels: 3, background: "green" },
  })
    .png()
    .toBuffer();
  return new File([new Uint8Array(bytes)], "imagem.png", { type: "image/png" });
}
const alterar = (preco: unknown) =>
  PATCH(
    new Request(url + "/item", {
      method: "PATCH",
      body: JSON.stringify({ preco, user_id: "intruso" }),
    }),
    context,
  );
const remover = () =>
  DELETE(new Request(url + "/item", { method: "DELETE" }), context);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  mocks.session.mockResolvedValue({ userId });
  mocks.configured.mockReturnValue(true);
  mocks.database.mockReturnValue({
    from: () => table,
    storage: { from: () => bucket },
  });
  mocks.fetch.mockResolvedValue({ anuncios: [], total: 0 });
  mocks.welcome.mockResolvedValue(true);
  mocks.confirmation.mockResolvedValue(true);
  table.single.mockResolvedValue({ data: { id: "item" } });
  table.maybeSingle.mockResolvedValue({
    data: { foto_url: prefix + "capa.webp" },
  });
  bucket.remove.mockResolvedValue({ error: null });
  bucket.upload.mockResolvedValue({ error: null });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Sessão e catálogo", () => {
  it("nega acesso às operações privadas antes de tocar os dados", async () => {
    mocks.session.mockResolvedValue({ userId: null });
    const responses = await Promise.all([
      criar(),
      alterar(10),
      remover(),
      meus(new Request(url)),
      excluirConta(),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401]);
    expect(mocks.database).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it("filtra meus anúncios pelo usuário da sessão e desabilita cache compartilhado", async () => {
    const res = await meus(new Request(url + "?user_id=outro&pagina=2"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(mocks.fetch).toHaveBeenCalledWith(
      expect.any(URLSearchParams),
      24,
      userId,
    );
    expect(mocks.fetch.mock.calls[0][0].toString()).toBe("pagina=2");
  });
  it("diferencia catálogo vazio de erro de consulta", async () => {
    expect((await buscar(new Request(url))).status).toBe(200);
    mocks.fetch.mockRejectedValueOnce(new Error("indisponível"));
    expect((await buscar(new Request(url))).status).toBe(503);
  });
});

describe("Publicação", () => {
  it("usa a sessão, normaliza contato e preço, confirma com ID e e-mail", async () => {
    const response = await criar({ user_id: "outro" });
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ id: "item" });
    expect(table.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: "Amflow PX",
        preco: 46900.99,
        cidade: "Campinas",
        estado: "SP",
        whatsapp: "55999998888",
        user_id: userId,
        latitude: null,
        longitude: null,
        foto_url: null,
      }),
    );
    expect(mocks.confirmation).toHaveBeenCalledWith(
      expect.objectContaining({ to: "teste@example.org", anuncioId: "item" }),
    );
  });
  it.each([
    ["titulo", "   "],
    ["titulo", "a".repeat(141)],
    ["descricao", "b".repeat(5001)],
    ["cidade", " "],
    ["estado", "XX"],
    ["whatsapp", "123"],
    ["categoria", "inexistente"],
    ["subcategoria", ""],
    ["subcategoria", "Gravel"],
    ["preco", "-1"],
    ["preco", "1.222"],
    ["preco", "Infinity"],
  ])("recusa campo inválido %s antes de salvar", async (key, value) => {
    expect((await criar({ [key]: value })).status).toBe(400);
    expect(table.insert).not.toHaveBeenCalled();
    expect(bucket.upload).not.toHaveBeenCalled();
  });
  it("aceita serviço sem subcategoria", async () => {
    expect(
      (await criar({ categoria: "Serviços", subcategoria: "" })).status,
    ).toBe(201);
  });
  it("aceita três fotos, converte para WebP e mantém a ordem da capa", async () => {
    const file = await foto();
    expect((await criar({}, [file, file, file])).status).toBe(201);
    const paths = bucket.upload.mock.calls.map(([path]) => path);
    expect(new Set(paths).size).toBe(3);
    expect(
      (await sharp(bucket.upload.mock.calls[0][1]).metadata()).format,
    ).toBe("webp");
    expect(table.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        foto_url: prefix + paths[0],
        foto_url2: prefix + paths[1],
        foto_url3: prefix + paths[2],
      }),
    );
    expect(bucket.remove).not.toHaveBeenCalled();
  });
  it("recusa quatro fotos antes de enviar ao storage", async () => {
    const file = await foto();
    expect((await criar({}, [file, file, file, file])).status).toBe(400);
    expect(bucket.upload).not.toHaveBeenCalled();
  });
  it("descarta foto enviada se outra falhar na decodificação", async () => {
    const invalida = new File(["dados inválidos"], "foto.png", {
      type: "image/png",
    });
    expect((await criar({}, [await foto(), invalida])).status).toBe(400);
    expect(table.insert).not.toHaveBeenCalled();
    expect(bucket.remove).toHaveBeenCalledWith([
      bucket.upload.mock.calls[0][0],
    ]);
  });
  it("trata falha de upload sem salvar anúncio", async () => {
    bucket.upload.mockResolvedValueOnce({
      error: new Error("falha no storage"),
    });
    expect((await criar({}, [await foto()])).status).toBe(500);
    expect(table.insert).not.toHaveBeenCalled();
  });
  it("limpa as fotos se o banco não salvar o anúncio", async () => {
    table.single.mockResolvedValueOnce({ error: new Error("falha na tabela") });
    expect((await criar({}, [await foto()])).status).toBe(500);
    expect(bucket.remove).toHaveBeenCalledWith([
      bucket.upload.mock.calls[0][0],
    ]);
    expect(mocks.confirmation).not.toHaveBeenCalled();
  });
  it("falha de confirmação não desfaz publicação", async () => {
    mocks.confirmation.mockRejectedValueOnce(new Error("falha no envio"));
    expect((await criar({}, [await foto()])).status).toBe(201);
    expect(bucket.remove).not.toHaveBeenCalled();
  });
});

describe("Gestão pelo vendedor", () => {
  it("altera apenas preço do próprio anúncio", async () => {
    expect((await alterar(15999.99)).status).toBe(200);
    expect(table.update).toHaveBeenCalledWith({ preco: 15999.99 });
    expect(table.eq).toHaveBeenCalledWith("id", "item");
    expect(table.eq).toHaveBeenCalledWith("user_id", userId);
  });
  it.each([-2, 0.001, "1.000,00", null])(
    "rejeita preço inválido %s",
    async (value) => {
      expect((await alterar(value)).status).toBe(400);
      expect(table.update).not.toHaveBeenCalled();
    },
  );
  it("não altera nem remove fotos se não houver anúncio do usuário", async () => {
    table.maybeSingle.mockResolvedValue({ data: null });
    expect((await alterar(100)).status).toBe(404);
    expect((await remover()).status).toBe(404);
    expect(bucket.remove).not.toHaveBeenCalled();
  });
  it("exclui somente o anúncio da sessão e as fotos de seu bucket", async () => {
    table.maybeSingle.mockResolvedValueOnce({
      data: {
        foto_url: prefix + "capa.webp",
        foto_url2: "https://outro.invalid/arquivo.webp",
      },
    });
    expect((await remover()).status).toBe(200);
    expect(table.eq).toHaveBeenCalledWith("id", "item");
    expect(table.eq).toHaveBeenCalledWith("user_id", userId);
    expect(bucket.remove).toHaveBeenCalledWith(["capa.webp"]);
  });
  it("não confirma exclusão diante de falha no banco", async () => {
    table.maybeSingle.mockResolvedValueOnce({ error: new Error("falha") });
    expect((await remover()).status).toBe(500);
    expect(bucket.remove).not.toHaveBeenCalled();
  });
  it("informa falha parcial na remoção das fotos", async () => {
    bucket.remove.mockResolvedValueOnce({ error: new Error("falha") });
    expect(await (await remover()).json()).toHaveProperty("warning");
  });
});

describe("Exclusão da conta", () => {
  it("bloqueia exclusão sem banco configurado", async () => {
    mocks.configured.mockReturnValue(false);
    expect((await excluirConta()).status).toBe(503);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it("preserva o login se não puder remover fotos", async () => {
    table.eq.mockResolvedValueOnce({
      data: [{ foto_url: prefix + "capa.webp" }],
    });
    bucket.remove.mockResolvedValueOnce({ error: new Error("falha") });
    expect((await excluirConta()).status).toBe(500);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });
  it("remove fotos e anúncios antes do usuário do Clerk", async () => {
    table.eq
      .mockResolvedValueOnce({ data: [{ foto_url: prefix + "capa.webp" }] })
      .mockResolvedValueOnce({ error: null });
    expect((await excluirConta()).status).toBe(200);
    expect(bucket.remove).toHaveBeenCalledWith(["capa.webp"]);
    expect(table.eq).toHaveBeenCalledWith("user_id", userId);
    expect(table.delete).toHaveBeenCalledBefore(mocks.deleteUser);
    expect(mocks.deleteUser).toHaveBeenCalledWith(userId);
  });
});

describe("Webhook de cadastro", () => {
  const secret =
    "whsec_" +
    Buffer.from("chave fictícia de testes locais").toString("base64");
  function evento(type: string, addresses: object[], valid = true) {
    vi.stubEnv("CLERK_WEBHOOK_SECRET", secret);
    const body = JSON.stringify({
      type,
      data: {
        first_name: "Ana",
        primary_email_address_id: "b",
        email_addresses: addresses,
      },
    });
    const now = new Date();
    const signature = new Webhook(secret).sign("evento", now, body);
    return webhook(
      new Request(url, {
        method: "POST",
        body,
        headers: {
          "svix-id": "evento",
          "svix-timestamp": String(Math.floor(now.getTime() / 1000)),
          "svix-signature": valid ? signature : "inválida",
        },
      }),
    );
  }
  it("envia boas-vindas para o e-mail principal", async () => {
    expect(
      (
        await evento("user.created", [
          { id: "a", email_address: "a@example.org" },
          { id: "b", email_address: "b@example.org" },
        ])
      ).status,
    ).toBe(200);
    expect(mocks.welcome).toHaveBeenCalledWith({
      firstName: "Ana",
      to: "b@example.org",
    });
  });
  it("ignora eventos sem e-mail ou sem cadastro", async () => {
    expect((await evento("user.created", [])).status).toBe(200);
    expect(
      (await evento("user.updated", [{ email_address: "a@example.org" }]))
        .status,
    ).toBe(200);
    expect(mocks.welcome).not.toHaveBeenCalled();
  });
  it("recusa assinatura inválida", async () => {
    expect((await evento("user.created", [], false)).status).toBe(400);
    expect(mocks.welcome).not.toHaveBeenCalled();
  });
});
