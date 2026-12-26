"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reviewSchema = z.object({
  membershipId: z.string().uuid(),
  status: z.enum(["active", "rejected"]),
});

export async function reviewRequest(formData: FormData) {
  const parsed = reviewSchema.safeParse({
    membershipId: formData.get("membershipId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.rpc("review_request", {
    target_membership_id: parsed.data.membershipId,
    target_status: parsed.data.status,
  });
  revalidatePath("/panel/solicitudes");
}

export async function revokeMembership(formData: FormData) {
  const membershipId = z.string().uuid().safeParse(formData.get("membershipId"));
  if (!membershipId.success) return;
  const supabase = await createClient();
  await supabase.rpc("revoke_membership", { target_membership_id: membershipId.data });
  revalidatePath("/panel/solicitudes");
}
