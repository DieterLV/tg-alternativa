export default function RecoverPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-16">
      <div className="rounded-3xl border border-[#dde4dc] bg-white p-6">
        <h1 className="text-3xl font-bold">Recuperar contraseña</h1>
        <p className="mt-3 text-sm text-[#59655e]">La recuperación se habilita desde Supabase Auth y el enlace de correo.</p>
        <a href="/login" className="mt-6 block text-center font-semibold underline">Volver a iniciar sesión</a>
      </div>
    </main>
  );
}
