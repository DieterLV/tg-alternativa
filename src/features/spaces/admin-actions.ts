"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSpaceSchema } from "./schemas";

export async function createSpace(formData: FormData) {
  const parsed = createSpaceSchema.safeParse({
    ownerId: formData.get("ownerId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    color: formData.get("color"),
  });
  if (!parsed.success) return;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: current } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (current?.role !== "superadmin") return;

  const { error: insertError } = await supabase.from("spaces").insert({
    owner_id: parsed.data.ownerId,
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    color: parsed.data.color,
  });
  if (insertError) return;
  const admin = createAdminClient();
  await admin.from("profiles").update({ role: "owner" }).eq("id", parsed.data.ownerId);
  revalidatePath("/admin");
}

export async function setSpaceStatus(formData: FormData) {
  const schema = z.object({ spaceId: z.string().uuid(), status: z.enum(["active", "suspended"]) });
  const parsed = schema.safeParse({ spaceId: formData.get("spaceId"), status: formData.get("status") });
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.from("spaces").update({ status: parsed.data.status }).eq("id", parsed.data.spaceId);
  revalidatePath("/admin");
}
