import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/phone";

type Props = { whatsapp: string; titulo: string; id: string };

export default function AnuncioWhatsAppButton({ whatsapp, titulo, id }: Props) {
  const site = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://webbikesbrasil.com"
  ).replace(/\/$/, "");
  const message = `Olá! Tenho interesse no anúncio “${titulo}”. Ainda está disponível?\n${site}/anuncios/${id}`;
  return (
    <a
      href={buildWhatsAppUrl(whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-4 text-base font-bold text-white transition hover:bg-emerald-900"
    >
      <MessageCircle size={21} />
      Chamar no WhatsApp
    </a>
  );
}
