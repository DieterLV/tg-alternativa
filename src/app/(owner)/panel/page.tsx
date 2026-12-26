import { createClient } from "@/lib/supabase/server";
import { getSessionAndProfile } from "@/lib/auth";
export const instant = false;


export default async function OwnerPanelPage() {
  const { user } = await getSessionAndProfile();
  const supabase = await createClient();
  const { data: spaces } = await supabase.from("spaces").select("id,name,slug,status").eq("owner_id", user?.id);
  const space = spaces?.[0];
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-8">
      <header className="flex items-center justify-between"><a href="/" className="text-xl font-bold">Alternativa</a><a href="/mi-cuenta" className="text-sm underline">Mi cuenta</a></header>
      <h1 className="mt-10 text-4xl font-bold">Panel del dueño</h1>
      {space ? (
        <>
          <p className="mt-2 text-[#59655e]">{space.name} · /e/{space.slug}</p>
          <nav className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
            {["contenido","colecciones","planes","solicitudes","usuarios","ajustes"].map((route) => <a key={route} href={`/panel/${route}`} className="rounded-2xl border bg-white p-4 font-semibold capitalize">{route}</a>)}
          </nav>
          <a href={`/e/${space.slug}`} className="mt-6 inline-block rounded-xl bg-[#1f5138] px-5 py-3 font-semibold text-white">Ver espacio público</a>
        </>
      ) : <div className="mt-8 rounded-2xl border border-dashed p-8">No tienes un espacio asignado todavía.</div>}
    </main>
  );
}
