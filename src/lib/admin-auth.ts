import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createServerSupabase() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot set cookies: safe to ignore there.
          }
        },
      },
    },
  );
}

/**
 * The ONLY admin check. Asks the database (is_admin() reads the
 * public.admin_emails allow-list), so the UI gate and the row-level-security
 * rules can never disagree. Fails CLOSED: any error means "not admin".
 */
export async function getAdminUser() {
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase.rpc("is_admin");
    if (error || data !== true) return null;
    return user;
  } catch {
    return null;
  }
}
