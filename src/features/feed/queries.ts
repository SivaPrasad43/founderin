import "server-only"
import { cache } from "react"
import { notFound } from "next/navigation"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { createClient } from "@/lib/supabase/server"
import type { MemberCard, Post } from "@/types/database"
import { FEED_PAGE_SIZE } from "./schema"

export type FeedPost = Post & { author: MemberCard | null }

/** Cards of registered members by id. Phone/email are never part of a card. */
export async function getMemberCards(ids: string[]) {
  const unique = [...new Set(ids)]
  if (!unique.length) return new Map<string, MemberCard>()
  const supabase = await createClient()
  const { data, error } = await supabase.from("member_cards").select("*").in("id", unique)
  if (error) throw new Error(`Failed to load members: ${error.message}`)
  return new Map(data.map((card) => [card.id, card]))
}

/** Newest first. `authorId` limits to one member's posts; `industry` to posts by members in that industry. */
export async function listPosts({ page, authorId, industry }: { page: number; authorId?: string; industry?: string }) {
  await requireOnboardedProfile()
  const supabase = await createClient()
  let query = supabase.from("posts").select("*")
  if (authorId) query = query.eq("author_id", authorId)
  if (industry) {
    // shortcut: ids go in the URL, fine for hundreds of members per industry; move to a view/RPC join past that.
    const { data: members, error } = await supabase.from("member_cards").select("id").eq("industry", industry)
    if (error) throw new Error(`Failed to load members: ${error.message}`)
    if (!members.length) return { posts: [] as FeedPost[], hasMore: false }
    query = query.in("author_id", members.map((m) => m.id))
  }
  const from = (page - 1) * FEED_PAGE_SIZE
  // One extra row tells us whether there is a next page, without a count query.
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + FEED_PAGE_SIZE)
  if (error && error.code !== "PGRST103") throw new Error(`Failed to load posts: ${error.message}`)

  const rows = data ?? []
  const pageRows = rows.slice(0, FEED_PAGE_SIZE)
  const authors = await getMemberCards(pageRows.map((p) => p.author_id))
  return {
    posts: pageRows.map((p): FeedPost => ({ ...p, author: authors.get(p.author_id) ?? null })),
    hasMore: rows.length > FEED_PAGE_SIZE,
  }
}

export const getMemberCard = cache(async (id: string) => {
  await requireOnboardedProfile()
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const card = (await getMemberCards([id])).get(id)
  if (!card) notFound()
  return card
})

export function parsePage(value: string | string[] | undefined) {
  const n = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(n) && n > 0 ? n : 1
}
