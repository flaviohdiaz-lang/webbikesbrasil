import Image from "next/image";
import Link from "next/link";

const groups = [
  [
    "Explorar",
    [
      ["/anuncios", "Ver anúncios"],
      ["/marcas", "Marcas"],
      ["/anuncios?categoria=Bicicletas%20El%C3%A9tricas", "E-bikes"],
      ["/pecas", "Peças"],
      ["/anuncios?categoria=Acess%C3%B3rios", "Acessórios"],
      ["/anuncios?categoria=Servi%C3%A7os", "Serviços"],
      ["/eventos", "Eventos"],
      ["/noticias", "Notícias"],
    ],
  ],
  [
    "Vender",
    [
      ["/anunciar", "Criar anúncio"],
      ["/minha-conta", "Meus anúncios"],
      ["/planos", "Planos"],
      ["/anuncie-sua-marca", "Anuncie sua marca"],
    ],
  ],
  [
    "Minha conta",
    [
      ["/minha-conta", "Gerenciar conta"],
      ["/favoritos", "Favoritos"],
      ["/politica-de-privacidade", "Política de privacidade"],
      ["/exclusao-de-conta", "Exclusão de conta"],
    ],
  ],
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="wrap grid grid-cols-2 gap-7 py-10 text-sm md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Link
            href="/"
            aria-label="Web Bikes Brasil"
            className="flex items-center gap-2"
          >
            <Image
              src="/marca.svg"
              width={99}
              height={47}
              className="h-auto w-[60px]"
              unoptimized
              alt=""
            />
            <span className="flex -skew-x-9 flex-col text-lg leading-none font-extrabold tracking-[-.055em] text-ink uppercase">
              WebBikes
              <span className="mt-0.5 text-[9px] tracking-[.45em] text-cobalt">
                Brasil
              </span>
            </span>
          </Link>
          <p className="mt-2 text-xs text-slate-500">
            © {new Date().getFullYear()} Web Bikes Brasil
          </p>
        </div>
        {groups.map(([title, links]) => (
          <nav
            key={title}
            aria-label={title}
            className="flex flex-col items-start gap-2"
          >
            <h2 className="mb-1 font-extrabold">{title}</h2>
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="font-medium text-slate-600 hover:text-cobalt hover:underline"
              >
                {label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </footer>
  );
}
