import { createClient } from "@/lib/supabase/server";
import { getSessionAndProfile } from "@/lib/auth";
import { reviewRequest, revokeMembership } from "@/features/memberships/owner-actions";
export const instant = false;


export default async function RequestsPage() {
  const { user } = await getSessionAndProfile();
  const supabase = await createClient();
  const { data: spaces } = await supabase.from("spaces").select("id,name").eq("owner_id", user?.id);
  const space = spaces?.[0];
  const { data: memberships } = space
    ? await supabase.from("memberships").select("id,status,amount,receipt_path,profiles(full_name),plans(name)").eq("space_id", space.id).order("created_at", { ascending: false })
    : { data: [] };
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8">
      <a href="/panel" className="text-sm underline">← Panel</a>
      <h1 className="mt-6 text-3xl font-bold">Solicitudes</h1>
      <div className="mt-6 grid gap-4">
        {(memberships ?? []).map((membership) => (
          <div key={membership.id} className="rounded-2xl border bg-white p-5">
            <p className="font-bold">{membership.profiles?.[0]?.full_name || "Usuario"}</p>
            <p className="text-sm text-[#59655e]">{membership.plans?.[0]?.name} · {Number(membership.amount).toFixed(2)} Bs · {membership.status}</p>
            {membership.status === "pending" && <div className="mt-4 flex gap-2">
              <form action={reviewRequest}><input type="hidden" name="membershipId" value={membership.id}/><input type="hidden" name="status" value="active"/><button className="rounded-lg bg-green-700 px-4 py-2 text-sm text-white">Aprobar</button></form>
              <form action={reviewRequest}><input type="hidden" name="membershipId" value={membership.id}/><input type="hidden" name="status" value="rejected"/><button className="rounded-lg border px-4 py-2 text-sm">Rechazar</button></form>
            </div>}
            {membership.status === "active" && <form action={revokeMembership} className="mt-4"><input type="hidden" name="membershipId" value={membership.id}/><button className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700">Revocar</button></form>}
          </div>
        ))}
        {(!memberships || memberships.length === 0) && <p className="rounded-2xl border border-dashed p-8 text-[#59655e]">No hay solicitudes.</p>}
      </div>
    </main>
  );
}
