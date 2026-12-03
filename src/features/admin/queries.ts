import "server-only"
import { cache } from "react"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { MEMBER_ROLES, type MemberRole } from "@/lib/constants"
import { createClient } from "@/lib/supabase/server"
import { MEMBERS_PAGE_SIZE, type MemberListParams } from "./params"

/**
 * Admin Data Access Layer.
 * Page checks here are for UX; RLS (`is_admin()` policy) is the real guard —
 * non-admins only ever see their own profile row.
 */

export const isCurrentUserAdmin = cache(async (): Promise<boolean> => {
  await connection()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("is_admin")
  if (error) return false
  return data === true
})

/** Signed-in, onboarded admin — anyone else gets a 404. */
export async function requireAdmin() {
  const profile = await requireOnboardedProfile()
  if (!(await isCurrentUserAdmin())) notFound()
  return profile
}

const MEMBER_LIST_COLUMNS =
  "id, full_name, email, phone, avatar_url, role, investor_type, specialty, onboarded_at, created_at" as const

/** Escape PostgREST `or()` / LIKE special characters in user search input. */
function escapeSearch(q: string) {
  return q.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/[,()*"]/g, " ").trim()
}

export async function listMembers({ q, role, status, page }: MemberListParams) {
  await requireAdmin()
  const supabase = await createClient()

  let query = supabase.from("profiles").select(MEMBER_LIST_COLUMNS, { count: "exact" })

  if (role) query = query.eq("role", role)
  if (status === "registered") query = query.not("onboarded_at", "is", null)
  if (status === "incomplete") query = query.is("onboarded_at", null)

  const term = escapeSearch(q)
  if (term) {
    const pattern = `*${term}*`
    query = query.or(`full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`)
  }

  const from = (page - 1) * MEMBERS_PAGE_SIZE
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + MEMBERS_PAGE_SIZE - 1)

  // Asking for a page past the end returns a range error; treat as empty.
  if (error && error.code !== "PGRST103") throw new Error(`Failed to load members: ${error.message}`)

  const total = count ?? 0
  return {
    rows: data ?? [],
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / MEMBERS_PAGE_SIZE)),
  }
}

export type MemberListRow = Awaited<ReturnType<typeof listMembers>>["rows"][number]

export async function getMember(id: string) {
  await requireAdmin()
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const supabase = await createClient()
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(`Failed to load member: ${error.message}`)
  if (!data) notFound()
  return data
}

export type MemberStats = {
  total: number
  registered: number
  new_7d: number
  by_role: Record<MemberRole, number>
}

export async function getMemberStats(): Promise<MemberStats> {
  await requireAdmin()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_member_stats")
  if (error) throw new Error(`Failed to load stats: ${error.message}`)
  const raw = (data ?? {}) as Partial<MemberStats>
  return {
    total: raw.total ?? 0,
    registered: raw.registered ?? 0,
    new_7d: raw.new_7d ?? 0,
    by_role: Object.fromEntries(MEMBER_ROLES.map((r) => [r, raw.by_role?.[r] ?? 0])) as Record<MemberRole, number>,
  }
}
