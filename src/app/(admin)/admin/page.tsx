import { createClient } from "@/lib/supabase/server";
import { createSpace, setSpaceStatus } from "@/features/spaces/admin-actions";
export const instant = false;


export default async function AdminPage() {
  const supabase = await createClient();
  const [{ data: spaces }, { data: users }] = await Promise.all([
    supabase.from("spaces").select("id,name,slug,status,owner_id").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,full_name,role").order("created_at", { ascending: false }),
  ]);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-8">
      <header className="flex items-center justify-between"><a href="/" className="text-xl font-bold">Alternativa</a><a href="/mi-cuenta" className="text-sm underline">Mi cuenta</a></header>
      <h1 className="mt-10 text-4xl font-bold">Administración</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_360px]">
        <section>
          <h2 className="text-xl font-bold">Espacios</h2>
          <div className="mt-4 grid gap-3">
            {(spaces ?? []).map((space) => (
              <div key={space.id} className="flex items-center justify-between rounded-2xl border bg-white p-4">
                <div><p className="font-bold">{space.name}</p><p className="text-sm text-[#59655e]">/e/{space.slug} · {space.status}</p></div>
                <form action={setSpaceStatus}>
                  <input type="hidden" name="spaceId" value={space.id}/>
                  <input type="hidden" name="status" value={space.status === "active" ? "suspended" : "active"}/>
                  <button className="rounded-lg border px-3 py-2 text-sm">{space.status === "active" ? "Suspender" : "Activar"}</button>
                </form>
              </div>
            ))}
            {(!spaces || spaces.length === 0) && <p className="rounded-2xl border border-dashed p-8 text-[#59655e]">No hay espacios.</p>}
          </div>
        </section>
        <aside className="h-fit rounded-2xl border bg-white p-5">
          <h2 className="text-xl font-bold">Crear espacio</h2>
          <form action={createSpace} className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm">Dueño<select name="ownerId" required className="rounded-lg border px-3 py-2"><option value="">Seleccionar usuario</option>{(users ?? []).filter((u) => u.role !== "superadmin").map((u) => <option key={u.id} value={u.id}>{u.full_name || u.id} ({u.role})</option>)}</select></label>
            <label className="grid gap-1 text-sm">Nombre<input name="name" required className="rounded-lg border px-3 py-2"/></label>
            <label className="grid gap-1 text-sm">Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="rounded-lg border px-3 py-2"/></label>
            <label className="grid gap-1 text-sm">Descripción<textarea name="description" className="rounded-lg border px-3 py-2"/></label>
            <label className="grid gap-1 text-sm">Color<input name="color" type="color" defaultValue="#1f5138" className="h-10 w-full"/></label>
            <button className="rounded-lg bg-[#1f5138] px-4 py-3 font-semibold text-white">Crear y asignar dueño</button>
          </form>
        </aside>
      </div>
    </main>
  );
}
