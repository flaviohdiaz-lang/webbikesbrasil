export default function CarregandoNoticias() {
  return (
    <main className="wrap py-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Notícias do ciclismo
      </h1>
      <p className="mt-3 text-sm text-slate-600" role="status">
        Carregando as manchetes…
      </p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="min-h-48 animate-pulse rounded-2xl bg-slate-200 sm:min-h-72"
          />
        ))}
      </div>
    </main>
  );
}
