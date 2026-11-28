import "server-only"
import { createClient } from "@/lib/supabase/server"
import type { Account, AppRole } from "./types"

const ROLES: AppRole[] = ["citizen", "authority", "worker", "admin"]

/**
 * Reads the signed-in user and their role from public.profiles.
 * The role always comes from the database (RLS: own row only), never from
 * user_metadata, which users can edit themselves.
 */
export async function getAccount(): Promise<Account | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_anonymous")
    .eq("id", user.id)
    .maybeSingle()

  const role = ROLES.includes(profile?.role as AppRole) ? (profile!.role as AppRole) : "citizen"

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? null,
    role,
    isAnonymous: profile?.is_anonymous ?? user.is_anonymous ?? false,
  }
}
