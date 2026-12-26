import { login } from "@/features/auth/actions";
export const instant = false;

export default function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <AsyncLogin searchParams={searchParams} />;
}

async function AsyncLogin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-16">
      <a href="/" className="text-sm text-[#557564]">← Alternativa</a>
      <div className="mt-10 rounded-3xl border border-[#dde4dc] bg-white p-6">
        <h1 className="text-3xl font-bold">Iniciar sesión</h1>
        {params.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">No pudimos iniciar sesión. Revisa tus datos.</p>}
        {params.notice && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">Revisa tu correo para confirmar la cuenta.</p>}
        <form action={login} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium">Correo<input name="email" type="email" required className="rounded-xl border px-4 py-3" /></label>
          <label className="grid gap-2 text-sm font-medium">Contraseña<input name="password" type="password" required className="rounded-xl border px-4 py-3" /></label>
          <button className="rounded-xl bg-[#1f5138] px-4 py-3 font-semibold text-white">Entrar</button>
        </form>
        <p className="mt-5 text-center text-sm">¿Nuevo aquí? <a href="/registro" className="font-semibold underline">Crear cuenta</a></p>
      </div>
    </main>
  );
}
