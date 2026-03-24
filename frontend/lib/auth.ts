import { createServerClient, createBrowserClient } from "./supabase"

/**
 * Gets the current logged-in authenticated user object. 
 * Can be used in both server context and client components (via createBrowserClient).
 * Defaults to server client if context not specified.
 */
export async function getCurrentUser() {
  const supabase = await createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}

/**
 * Gets the custom user profile record from the public.users table.
 */
export async function getUserProfile() {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createServerClient()
  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error || !profile) {
    console.error("Error fetching user profile:", error)
    return null
  }

  return profile
}

/**
 * Signs the user out. Used in server context. 
 * For client components, prefer executing `createBrowserClient().auth.signOut()` directly.
 */
export async function signOut() {
  const supabase = await createServerClient()
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    console.error("Error signing out:", error)
  }
}
