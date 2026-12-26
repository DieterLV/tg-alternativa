export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="flex items-center justify-between border-b border-[#dde4dc] px-5 py-4 md:px-10">
        <a href="/" className="text-xl font-bold tracking-tight">Alternativa</a>
        <nav className="flex gap-2 text-sm">
          <a href="/login" className="rounded-full px-4 py-2">Iniciar sesión</a>
          <a href="/registro" className="rounded-full bg-[#1f5138] px-4 py-2 text-white">Crear cuenta</a>
        </nav>
      </header>
      <section className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 md:flex-row md:items-center md:py-24">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#557564]">Contenido con acceso protegido</p>
          <h1 className="text-5xl font-bold leading-[1.05] md:text-7xl">Tu conocimiento, organizado para crecer.</h1>
          <p className="mt-6 max-w-xl text-lg text-[#59655e]">Crea espacios de cursos, clases, recetas y recursos privados. Comparte muestras gratuitas y administra solicitudes con pagos manuales.</p>
        </div>
        <div className="grid w-full max-w-md gap-3 rounded-3xl border border-[#dde4dc] bg-white p-5 shadow-sm md:ml-auto">
          <div className="rounded-2xl bg-[#e8efe7] p-5">
            <p className="text-sm text-[#557564]">Accesos activos</p>
            <p className="mt-1 text-3xl font-bold">Seguros y medibles</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border p-4"><p className="text-2xl font-bold">50 MB</p><p className="text-xs text-[#59655e]">máximo por archivo</p></div>
            <div className="rounded-2xl border p-4"><p className="text-2xl font-bold">5 min</p><p className="text-xs text-[#59655e]">duración de enlaces</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}
