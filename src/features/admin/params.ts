import { z } from "zod"
import { MEMBER_ROLES } from "@/lib/constants"

export const MEMBER_STATUSES = ["registered", "incomplete"] as const
export type MemberStatus = (typeof MEMBER_STATUSES)[number]

export const MEMBERS_PAGE_SIZE = 25

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v)

/** Parse `?q=&role=&status=&page=`. Bad values fall back to defaults instead of erroring. */
const memberListParamsSchema = z.object({
  q: z.preprocess(first, z.string().trim().max(80).catch("")).default(""),
  role: z.preprocess(first, z.enum(MEMBER_ROLES).optional().catch(undefined)),
  status: z.preprocess(first, z.enum(MEMBER_STATUSES).optional().catch(undefined)),
  page: z.preprocess(first, z.coerce.number().int().min(1).catch(1)).default(1),
})

export type MemberListParams = z.infer<typeof memberListParamsSchema>

export function parseMemberListParams(searchParams: Record<string, string | string[] | undefined>) {
  return memberListParamsSchema.parse(searchParams)
}

/** Build a query string from params, dropping defaults. */
export function memberListQuery(params: Partial<MemberListParams>) {
  const qs = new URLSearchParams()
  if (params.q) qs.set("q", params.q)
  if (params.role) qs.set("role", params.role)
  if (params.status) qs.set("status", params.status)
  if (params.page && params.page > 1) qs.set("page", String(params.page))
  const s = qs.toString()
  return s ? `?${s}` : ""
}
