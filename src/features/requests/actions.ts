"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"
import { contactRequestSchema, type FormState } from "@/features/feed/schema"
import { requireOnboardedProfile } from "@/features/profile/queries"
import { appUrl, emailMember } from "@/lib/email"
import { ROUTES } from "@/lib/routes"
import { createClient } from "@/lib/supabase/server"

export async function sendContactRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactRequestSchema.safeParse({
    memberId: formData.get("memberId"),
    note: formData.get("note") ?? undefined,
  })
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request." }

  const me = await requireOnboardedProfile()
  if (me.role !== "investor") return { ok: false, error: "Only investors can request contact." }

  const { memberId, note } = parsed.data
  const supabase = await createClient()
  const { error } = await supabase
    .from("contact_requests")
    .insert({ investor_id: me.id, member_id: memberId, note: note || null })
  if (error?.code === "23505") return { ok: false, error: "You've already sent this member a request." }
  if (error?.code === "42501") return { ok: false, error: "You can't request contact with this member." }
  if (error) return { ok: false, error: "Could not send. Please try again." }

  const link = await appUrl(ROUTES.requests)
  const name = me.full_name || "An investor"
  after(() =>
    emailMember(
      memberId,
      `${name} wants to connect on FounderIn`,
      `${name}${me.organisation ? ` (${me.organisation})` : ""} would like to connect with you.\n\n` +
        (note ? `Their note:\n${note}\n\n` : "") +
        `Accept to share phone numbers with each other, or decline:\n${link}\n`,
    ),
  )

  revalidatePath("/", "layout")
  return { ok: true, message: "Request sent." }
}

/** The requested member accepts or declines. Phones are shared on accept (see my_connections). */
export async function respondContactRequest(requestId: string, accept: boolean): Promise<FormState> {
  const me = await requireOnboardedProfile()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contact_requests")
    .update({ status: accept ? "accepted" : "declined" })
    .eq("id", requestId)
    .eq("member_id", me.id)
    .eq("status", "pending")
    .select("investor_id")
    .maybeSingle()
  if (error || !data) return { ok: false, error: "Could not update the request." }

  if (accept) {
    const link = await appUrl(ROUTES.requests)
    const name = me.full_name || "A member"
    after(() =>
      emailMember(
        data.investor_id,
        `${name} accepted your request on FounderIn`,
        `${name} accepted your contact request. You can now see each other's phone number:\n${link}\n`,
      ),
    )
  }

  revalidatePath("/", "layout")
  return { ok: true, message: accept ? "Accepted. You can now contact each other." : "Request declined." }
}
