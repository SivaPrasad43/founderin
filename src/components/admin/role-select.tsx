"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { setMemberRole } from "@/features/admin/actions"
import { BUSINESS_ROLES, MEMBER_ROLES, ROLE_META, type MemberRole } from "@/lib/constants"

/** Admin-only category switch; members can't move to or from investor themselves. */
export function RoleSelect({ memberId, role }: { memberId: string; role: string }) {
  const [pending, startTransition] = useTransition()

  const change = (next: string) => {
    if (next === role) return
    const label = ROLE_META[next as MemberRole].label
    const bothBusiness = [role, next].every((r) => BUSINESS_ROLES.includes(r as MemberRole))
    const lines = [
      `Change this member's category to ${label}?`,
      !bothBusiness && "Details from their current category will be cleared.",
      (role === "investor" || next === "investor") && "Their pending contact requests will be cancelled.",
    ]
    if (!window.confirm(lines.filter(Boolean).join("\n\n"))) return
    startTransition(async () => {
      const result = await setMemberRole(memberId, next)
      if (result.ok) toast.success(result.message)
      else toast.error(result.error)
    })
  }

  return (
    <Select value={role} onValueChange={change} disabled={pending}>
      <SelectTrigger aria-label="Member category" className="h-9 w-full max-w-64 rounded-[3px] bg-white text-[13px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {MEMBER_ROLES.map((r) => (
          <SelectItem key={r} value={r}>
            {ROLE_META[r].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
