import { register } from "@/features/auth/actions";
export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-16">
      <a href="/" className="text-sm text-[#557564]">← Alternativa</a>
      <div className="mt-10 rounded-3xl border border-[#dde4dc] bg-white p-6">
        <h1 className="text-3xl font-bold">Crear cuenta</h1>
        {params.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">No pudimos crear la cuenta.</p>}
        <form action={register} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium">Nombre completo<input name="fullName" required className="rounded-xl border px-4 py-3" /></label>
          <label className="grid gap-2 text-sm font-medium">Correo<input name="email" type="email" required className="rounded-xl border px-4 py-3" /></label>
          <label className="grid gap-2 text-sm font-medium">Contraseña<input name="password" type="password" minLength={6} required className="rounded-xl border px-4 py-3" /></label>
          <button className="rounded-xl bg-[#1f5138] px-4 py-3 font-semibold text-white">Registrarme</button>
        </form>
      </div>
    </main>
  );
}
