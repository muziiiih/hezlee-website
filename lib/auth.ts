import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUnifiedUser } from "@/lib/auth-server";

export const ADMIN_EMAIL = "hezleeindia@gmail.com";

export function isAdminEmail(email?: string | null): boolean {
  return (email || "").trim().toLowerCase() === ADMIN_EMAIL;
}

export async function requireAdmin() {
  const user = await getUnifiedUser();
  const hasServiceRole = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const supabase = hasServiceRole ? createAdminClient() : await createClient();

  if (!user) {
    return { supabase, user: null, error: "Unauthenticated" as const };
  }

  if (!isAdminEmail(user.email)) {
    return { supabase, user, error: "Forbidden" as const };
  }

  if (hasServiceRole && user.source === "supabase") {
    await supabase
      .from("profiles")
      .upsert(
        { id: user.id, full_name: user.name || "HEZLEE Admin", role: "admin" },
        { onConflict: "id" }
      );
  }

  return { supabase, user, error: null };
}
