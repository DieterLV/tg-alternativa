"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requestAccessSchema } from "./schemas";

export async function requestAccess(formData: FormData) {
  const parsed = requestAccessSchema.safeParse({
    planId: formData.get("planId"),
    receiptPath: formData.get("receiptPath"),
  });
  if (!parsed.success) redirect("/mi-cuenta?error=datos");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.rpc("request_access", {
    target_plan_id: parsed.data.planId,
    target_receipt_path: parsed.data.receiptPath,
  });
  if (error) redirect("/mi-cuenta?error=solicitud");
  revalidatePath("/mi-cuenta");
  redirect("/mi-cuenta?notice=pending");
}
