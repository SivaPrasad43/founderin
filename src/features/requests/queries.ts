import "server-only"
import { cache } from "react"
import { isCurrentUserAdmin } from "@/features/admin/queries"
import { getMemberCards } from "@/features/feed/queries"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { createClient } from "@/lib/supabase/server"
import type { ContactRequest } from "@/types/database"

export type RequestStatus = ContactRequest["status"]

/** Phones of members the viewer is connected with (accepted request, either side). */
const getConnections = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("my_connections")
  if (error) throw new Error(`Failed to load connections: ${error.message}`)
  return new Map(data.filter((c) => c.phone).map((c) => [c.id, c.phone as string]))
})

/** Who is looking, and their contact state with everyone else. */
export const getViewer = cache(async () => {
  const profile = await requireOnboardedProfile()
  const supabase = await createClient()
  const isInvestor = profile.role === "investor"
  const [isAdmin, phones, sent] = await Promise.all([
    isCurrentUserAdmin(),
    getConnections(),
    isInvestor
      ? supabase.from("contact_requests").select("member_id, status").eq("investor_id", profile.id)
      : Promise.resolve({ data: [], error: null }),
  ])
  if (sent.error) throw new Error(`Failed to load requests: ${sent.error.message}`)
  return {
    profile,
    isAdmin,
    isInvestor,
    phones,
    /** Investor only: status of their request to each member. */
    sentStatus: new Map(sent.data.map((r) => [r.member_id, r.status as RequestStatus])),
  }
})

export type Viewer = Awaited<ReturnType<typeof getViewer>>

/** Requests the viewer received and sent, newest first, with the other party's card. */
export async function listRequests() {
  const { profile, phones } = await getViewer()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contact_requests")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to load requests: ${error.message}`)

  const otherId = (r: ContactRequest) => (r.investor_id === profile.id ? r.member_id : r.investor_id)
  const cards = await getMemberCards(data.map(otherId))
  const rows = data.map((r) => ({
    ...r,
    other: cards.get(otherId(r)) ?? null,
    phone: phones.get(otherId(r)) ?? null,
  }))
  return {
    received: rows.filter((r) => r.member_id === profile.id),
    sent: rows.filter((r) => r.investor_id === profile.id),
  }
}

export type RequestRow = Awaited<ReturnType<typeof listRequests>>["received"][number]

export async function pendingRequestCount(userId: string) {
  const supabase = await createClient()
  const { count } = await supabase
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("member_id", userId)
    .eq("status", "pending")
  return count ?? 0
}
