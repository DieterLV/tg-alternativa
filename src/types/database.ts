export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: { Row: { id: string; full_name: string; role: "user" | "owner" | "superadmin"; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      spaces: { Row: { id: string; owner_id: string; slug: string; name: string; description: string; logo_path: string | null; color: string; payment_qr_path: string | null; status: "active" | "suspended"; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      collections: { Row: { id: string; space_id: string; title: string; position: number; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      contents: { Row: { id: string; space_id: string; collection_id: string | null; title: string; summary: string; type: "video" | "image" | "pdf" | "text"; cover_path: string | null; is_free: boolean; is_published: boolean; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      content_assets: { Row: { content_id: string; body: string | null; file_path: string | null; mime_type: string | null; size_bytes: number | null; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      plans: { Row: { id: string; space_id: string; collection_id: string | null; name: string; price: number; duration_days: number | null; is_active: boolean; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
      memberships: { Row: { id: string; user_id: string; space_id: string; plan_id: string; status: "pending" | "active" | "rejected" | "revoked"; amount: number; receipt_path: string | null; starts_at: string | null; expires_at: string | null; reviewed_by: string | null; reviewed_at: string | null; created_at: string }; Insert: Record<string, unknown>; Update: Record<string, unknown>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: {
      is_superadmin: { Args: Record<string, never>; Returns: boolean };
      owns_space: { Args: { space_id: string }; Returns: boolean };
      has_access: { Args: { target_content_id: string }; Returns: boolean };
      request_access: { Args: { target_plan_id: string; target_receipt_path: string }; Returns: string };
      review_request: { Args: { target_membership_id: string; target_status: "active" | "rejected" }; Returns: undefined };
      revoke_membership: { Args: { target_membership_id: string }; Returns: undefined };
    };
    Enums: {
      app_role: "user" | "owner" | "superadmin";
      space_status: "active" | "suspended";
      content_type: "video" | "image" | "pdf" | "text";
      membership_status: "pending" | "active" | "rejected" | "revoked";
    };
  };
};
