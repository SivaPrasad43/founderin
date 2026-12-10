"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { FormState } from "@/features/feed/schema"
import { MEMBER_ROLES, ROLE_META } from "@/lib/constants"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "./queries"

const input = z.object({ memberId: z.uuid(), role: z.enum(MEMBER_ROLES) })

/** Admin changes a member's category; the RPC clears the old category's fields and pending requests. */
export async function setMemberRole(memberId: string, role: string): Promise<FormState> {
  const parsed = input.safeParse({ memberId, role })
  if (!parsed.success) return { ok: false, error: "Invalid category." }

  await requireAdmin()
  const supabase = await createClient()
  const { error } = await supabase.rpc("admin_set_member_role", {
    target: parsed.data.memberId,
    new_role: parsed.data.role,
  })
  if (error) return { ok: false, error: "Could not change the category." }

  revalidatePath("/", "layout")
  return { ok: true, message: `Category changed to ${ROLE_META[parsed.data.role].label}.` }
}
