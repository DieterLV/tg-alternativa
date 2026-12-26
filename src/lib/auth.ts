import { createClient } from "@/lib/supabase/server";

export type AppRole = "user" | "owner" | "superadmin";

export async function getSessionAndProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  return { user, profile };
}
