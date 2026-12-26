import { createClient } from "@/lib/supabase/server";
import { ReceiptUploadForm } from "@/components/ReceiptUploadForm";
export const instant = false;


export default async function SpacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: space } = await supabase.from("spaces").select("*").eq("slug", slug).eq("status", "active").maybeSingle();
  if (!space) {
    return <main className="mx-auto min-h-screen max-w-3xl px-5 py-16"><h1 className="text-3xl font-bold">Espacio no encontrado</h1></main>;
  }
  const [{ data: contents }, { data: plans }] = await Promise.all([
    supabase.from("contents").select("id,title,summary,type,cover_path,is_free").eq("space_id", space.id).eq("is_published", true).order("created_at", { ascending: false }),
    supabase.from("plans").select("id,name,price,duration_days").eq("space_id", space.id).eq("is_active", true),
  ]);
  return (
    <main className="min-h-screen">
      <header className="border-b px-5 py-5" style={{ borderBottomColor: `${space.color}55` }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="/" className="text-sm text-[#59655e]">← Alternativa</a>
          <a href="/mi-cuenta" className="rounded-full border px-4 py-2 text-sm">Mi cuenta</a>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="rounded-3xl p-7 text-white" style={{ background: space.color }}>
          <p className="text-sm opacity-80">Espacio educativo</p>
          <h1 className="mt-2 text-4xl font-bold md:text-6xl">{space.name}</h1>
          <p className="mt-4 max-w-2xl opacity-90">{space.description || "Contenido preparado especialmente para ti."}</p>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_340px]">
          <section>
            <h2 className="text-2xl font-bold">Contenido</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {(contents ?? []).map((item) => (
                <a key={item.id} href={`/e/${slug}/c/${item.id}`} className="rounded-2xl border border-[#dde4dc] bg-white p-5">
                  <div className="flex items-center justify-between"><span className="text-xs uppercase tracking-wider text-[#557564]">{item.type}</span>{item.is_free && <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">Gratis</span>}</div>
                  <h3 className="mt-3 text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#59655e]">{item.summary}</p>
                </a>
              ))}
              {(!contents || contents.length === 0) && <p className="rounded-2xl border border-dashed p-8 text-[#59655e]">Aún no hay contenido publicado.</p>}
            </div>
          </section>
          <aside className="h-fit rounded-3xl border border-[#dde4dc] bg-white p-5">
            <h2 className="text-xl font-bold">Planes de acceso</h2>
            <div className="mt-4 grid gap-4">
              {(plans ?? []).map((plan) => (
                <div key={plan.id} className="rounded-2xl border p-4">
                  <p className="font-bold">{plan.name}</p>
                  <p className="mt-1 text-2xl font-bold">{Number(plan.price).toFixed(2)} Bs</p>
                  <p className="mt-1 text-xs text-[#59655e]">{plan.duration_days ? `${plan.duration_days} días` : "Acceso permanente"}</p>
                  <div className="mt-4"><ReceiptUploadForm planId={plan.id} spaceId={space.id} planName={plan.name} /></div>
                </div>
              ))}
              {(!plans || plans.length === 0) && <p className="text-sm text-[#59655e]">No hay planes activos.</p>}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
