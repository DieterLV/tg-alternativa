import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ contentId: string }> }) {
  const { contentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Autenticación requerida" }, { status: 401 });

  const { data: allowed } = await supabase.rpc("has_access", { target_content_id: contentId });
  if (!allowed) return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });

  const { data: asset } = await supabase
    .from("content_assets")
    .select("file_path")
    .eq("content_id", contentId)
    .maybeSingle();
  if (!asset?.file_path) return NextResponse.json({ error: "Archivo no disponible" }, { status: 404 });

  const { data, error } = await supabase.storage
    .from("content")
    .createSignedUrl(asset.file_path, 300);
  if (error || !data?.signedUrl) return NextResponse.json({ error: "No se pudo generar el archivo" }, { status: 403 });
  return NextResponse.redirect(data.signedUrl);
}
