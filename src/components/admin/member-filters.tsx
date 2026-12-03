"use client"

import { useEffect, useEffectEvent, useState, useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loading03Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { Icon } from "@/components/icon"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { memberListQuery, type MemberListParams, type MemberStatus } from "@/features/admin/params"
import { MEMBER_ROLES, ROLE_META, type MemberRole } from "@/lib/constants"

const ALL = "all"

export function MemberFilters({ params }: { params: MemberListParams }) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()
  const [q, setQ] = useState(params.q)
  const hasFilters = Boolean(params.q || params.role || params.status)

  function navigate(next: Partial<MemberListParams>) {
    // Any filter change resets to page 1.
    const merged = { ...params, ...next, page: 1 }
    startTransition(() => router.replace(`${pathname}${memberListQuery(merged)}`, { scroll: false }))
  }

  const searchIfChanged = useEffectEvent((value: string) => {
    if (value !== params.q) navigate({ q: value })
  })

  // Debounce search typing.
  useEffect(() => {
    const id = setTimeout(() => searchIfChanged(q.trim()), 300)
    return () => clearTimeout(id)
  }, [q])

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        navigate({ q: q.trim() })
      }}
      className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_180px_180px] sm:gap-2.5"
    >
      <label className="relative col-span-2 sm:col-span-1">
        <span className="sr-only">Search members</span>
        <Icon
          icon={pending ? Loading03Icon : Search01Icon}
          size={16}
          className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-muted ${pending ? "animate-spin" : ""}`}
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={80}
          placeholder="Search name, email or phone"
          className="h-11 w-full rounded-[3px] border border-input bg-white pr-3 pl-9 text-[16px] text-brand-ink sm:text-[13px] outline-none transition-colors placeholder:text-brand-muted/70 focus-visible:border-brand-blue"
        />
      </label>

      <Select
        value={params.role ?? ALL}
        onValueChange={(v) => navigate({ role: v === ALL ? undefined : (v as MemberRole) })}
      >
        <SelectTrigger aria-label="Role" className="h-11 w-full rounded-[3px] bg-white text-[14px] data-[size=default]:h-11 sm:text-[13px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>All roles</SelectItem>
          {MEMBER_ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {ROLE_META[r].short}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={params.status ?? ALL}
        onValueChange={(v) => navigate({ status: v === ALL ? undefined : (v as MemberStatus) })}
      >
        <SelectTrigger aria-label="Status" className="h-11 w-full rounded-[3px] bg-white text-[14px] data-[size=default]:h-11 sm:text-[13px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>All statuses</SelectItem>
          <SelectItem value="registered">Registered</SelectItem>
          <SelectItem value="incomplete">Incomplete</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <div className="col-span-2 flex items-center justify-between text-[12px] sm:col-span-3">
          <span className="text-brand-muted">Filters applied</span>
          <button
            type="button"
            onClick={() => {
              setQ("")
              navigate({ q: "", role: undefined, status: undefined })
            }}
            className="-my-2 py-2 font-medium text-brand-blue hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
    </form>
  )
}
