"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { requestAccess } from "@/features/memberships/actions";

export function ReceiptUploadForm({ planId, spaceId, planName }: { planId: string; spaceId: string; planName: string }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function submit(formData: FormData) {
    const file = formData.get("receipt") as File;
    if (!file || file.size > 50 * 1024 * 1024) {
      setError("El comprobante debe pesar 50 MB o menos.");
      return;
    }
    setUploading(true);
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${spaceId}/${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("receipts").upload(path, file, { upsert: false });
    if (uploadError) {
      setError("No pudimos subir el comprobante.");
      setUploading(false);
      return;
    }
    formData.set("receiptPath", path);
    await requestAccess(formData);
  }

  return (
    <form action={submit} className="grid gap-3">
      <input type="hidden" name="planId" value={planId} />
      <input type="hidden" name="receiptPath" value="" />
      <label className="grid gap-2 text-sm font-medium">
        Comprobante para {planName}
        <input name="receipt" type="file" accept="image/jpeg,image/png,application/pdf" required className="text-sm" />
      </label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={uploading} className="rounded-xl bg-[#1f5138] px-4 py-3 font-semibold text-white disabled:opacity-60">
        {uploading ? "Subiendo..." : "Enviar solicitud"}
      </button>
    </form>
  );
}
