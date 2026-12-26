import { createClient } from "@/lib/supabase/server";
export const instant = false;


export default async function ContentPage({ params }: { params: Promise<{ slug: string; contentId: string }> }) {
  const { slug, contentId } = await params;
  const supabase = await createClient();
  const { data: content } = await supabase
    .from("contents")
    .select("id,title,summary,type,is_free,space_id,spaces(slug,name)")
    .eq("id", contentId)
    .eq("is_published", true)
    .maybeSingle();
  if (!content) return <main className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-bold">Contenido no encontrado</h1></main>;
  const { data: allowed } = await supabase.rpc("has_access", { target_content_id: contentId });
  const asset = allowed ? await supabase.from("content_assets").select("body,file_path,mime_type").eq("content_id", contentId).maybeSingle() : null;

  return (
    <main className="min-h-screen">
      <header className="border-b px-5 py-5"><div className="mx-auto max-w-4xl"><a href={`/e/${slug}`} className="text-sm">← Volver al espacio</a></div></header>
      <article className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-sm uppercase tracking-wider text-[#557564]">{content.type}</p>
        <h1 className="mt-3 text-4xl font-bold">{content.title}</h1>
        <p className="mt-4 text-lg text-[#59655e]">{content.summary}</p>
        {allowed ? (
          <div className="mt-8 rounded-3xl border bg-white p-6">
            {asset?.data?.body && <div className="prose whitespace-pre-wrap">{asset.data.body}</div>}
            {asset?.data?.file_path && <a href={`/api/private/${contentId}`} target="_blank" className="mt-4 inline-block rounded-xl bg-[#1f5138] px-5 py-3 font-semibold text-white">Abrir archivo protegido</a>}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed p-8 text-center">
            <p className="text-xl font-bold">Acceso privado</p>
            <p className="mt-2 text-[#59655e]">Solicita un plan en el espacio para ver este contenido.</p>
            <a href={`/e/${slug}`} className="mt-5 inline-block rounded-xl bg-[#1f5138] px-5 py-3 font-semibold text-white">Ver planes</a>
          </div>
        )}
      </article>
    </main>
  );
}
