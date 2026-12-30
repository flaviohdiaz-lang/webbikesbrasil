"use client";

import { useUser } from "@clerk/nextjs";
import { Heart, Menu, Plus, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  ["/", "Início"],
  ["/anuncios", "Comprar"],
  ["/marcas", "Marcas"],
  ["/pecas", "Peças"],
  ["/eventos", "Eventos"],
  ["/noticias", "Notícias"],
  ["/planos", "Planos"],
];

export default function SiteNav() {
  const path = usePathname();
  const { isSignedIn, isLoaded } = useUser();
  const [open, setOpen] = useState(false);
  const account = isSignedIn ? "/minha-conta" : "/sign-in";
  const label = isSignedIn ? "Minha conta" : "Entrar";
  const pages = links.map(([href, text]) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      className="border-b-[3px] border-transparent py-3 font-semibold text-slate-600 hover:text-cobalt aria-[current]:border-signal aria-[current]:text-ink lg:pt-1 lg:pb-1.5"
    >
      {text}
    </Link>
  ));
  return (
    <header
      className="relative z-20 border-b border-black/5 bg-white text-sm"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <div className="wrap flex h-16 items-center justify-between gap-2 lg:h-20">
        <Link
          href="/"
          aria-label="Web Bikes Brasil"
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <Image
            src="/marca.svg"
            alt=""
            width={99}
            height={47}
            unoptimized
            className="h-auto w-10 min-[360px]:w-12 sm:w-[70px]"
          />
          <span className="flex -skew-x-9 flex-col text-[15px] min-[360px]:text-[17px] leading-none font-extrabold tracking-[-.055em] text-ink uppercase sm:text-[22px]">
            WebBikes
            <span className="mt-0.5 text-[8px] tracking-[.45em] text-cobalt sm:text-[10px]">
              Brasil
            </span>
          </span>
        </Link>
        <nav
          className="hidden items-center gap-4 lg:flex xl:gap-7"
          aria-label="Principal"
        >
          {pages}
        </nav>
        <div className="flex items-center gap-2 sm:gap-5">
          <Link
            href="/favoritos"
            aria-label="Favoritos"
            title="Favoritos"
            className="hidden p-2 hover:text-cobalt sm:block"
          >
            <Heart size={21} />
          </Link>
          <Link
            href={account}
            className="hidden items-center gap-2 font-bold hover:text-cobalt sm:flex"
          >
            <UserRound size={20} />
            {label}
          </Link>
          <Link
            href={
              isLoaded && !isSignedIn
                ? "/sign-in?redirect_url=%2Fanunciar"
                : "/anunciar"
            }
            className="flex items-center gap-1 rounded-xl bg-ink px-2.5 min-[360px]:px-3 py-2.5 font-bold text-white transition hover:bg-cobalt sm:gap-2 sm:px-5 sm:py-3"
          >
            <Plus size={18} strokeWidth={2.6} />
            Anunciar
          </Link>
          <button
            className="p-1.5 lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu" className="wrap flex flex-col pb-5 lg:hidden">
          {pages}
          <Link href="/favoritos" className="py-3 font-semibold">
            Favoritos
          </Link>
          <Link href={account} className="py-3 font-bold">
            {label}
          </Link>
          {!isSignedIn && (
            <Link href="/sign-up" className="py-3 font-bold">
              Criar conta
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
