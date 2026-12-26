import { createClient } from "@/lib/supabase/server";
import { getSessionAndProfile } from "@/lib/auth";
import { logout } from "@/features/auth/actions";
export const instant = false;


export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const { profile } = await getSessionAndProfile();
  const supabase = await createClient();
  const { data: memberships } = await supabase
    .from("memberships")
    .select("id,status,amount,starts_at,expires_at,spaces(name,slug),plans(name)")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8">
      <header className="flex items-center justify-between">
        <a href="/" className="text-xl font-bold">Alternativa</a>
        <form action={logout}><button className="text-sm underline">Cerrar sesión</button></form>
      </header>
      {params.notice && <p className="mt-6 rounded-xl bg-green-50 p-4 text-green-800">Solicitud enviada. El dueño debe aprobarla.</p>}
      {params.error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-800">No pudimos procesar la solicitud.</p>}
      <h1 className="mt-10 text-4xl font-bold">Hola, {profile?.full_name || "usuario"}</h1>
      <p className="mt-2 text-[#59655e]">Tus solicitudes y accesos</p>
      <section className="mt-8 grid gap-4">
        {(memberships ?? []).map((membership) => {
          const expired = membership.status === "active" && membership.expires_at && new Date(membership.expires_at) <= new Date();
          return (
            <div key={membership.id} className="grid gap-3 rounded-2xl border border-[#dde4dc] bg-white p-5 md:grid-cols-[1fr_auto]">
              <div>
                <p className="font-bold">{membership.spaces?.[0]?.name}</p>
                <p className="text-sm text-[#59655e]">{membership.plans?.[0]?.name} · {Number(membership.amount).toFixed(2)} Bs</p>
                {membership.expires_at && <p className="mt-2 text-sm">Vence: {new Date(membership.expires_at).toLocaleString("es-BO", { timeZone: "America/La_Paz" })}</p>}
              </div>
              <span className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${expired ? "bg-gray-100" : membership.status === "active" ? "bg-green-100 text-green-800" : membership.status === "pending" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}>
                {expired ? "expired" : membership.status}
              </span>
            </div>
          );
        })}
        {(!memberships || memberships.length === 0) && <div className="rounded-2xl border border-dashed p-10 text-center text-[#59655e]">Todavía no tienes solicitudes de acceso.</div>}
      </section>
    </main>
  );
}
