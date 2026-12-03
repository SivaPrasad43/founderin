import type { MemberStats as Stats } from "@/features/admin/queries"
import { MEMBER_ROLES, ROLE_META } from "@/lib/constants"

export function MemberStats({ stats }: { stats: Stats }) {
  const cards = [
    { label: "Total sign-ups", value: stats.total },
    { label: "Registered", value: stats.registered },
    { label: "New · 7 days", value: stats.new_7d },
  ]
  return (
    <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(3,1fr)_2fr]">
      {cards.map((c) => (
        <div key={c.label} className="rounded-[6px] border border-brand-stroke bg-white p-4">
          <p className="text-[11px] tracking-wide text-brand-muted uppercase">{c.label}</p>
          <p className="mt-1.5 text-[26px] leading-none font-[450] text-brand-ink tabular-nums">
            {c.value.toLocaleString("en-IN")}
          </p>
        </div>
      ))}
      <div className="rounded-[6px] border border-brand-stroke bg-white p-4 sm:col-span-3 lg:col-span-1">
        <p className="text-[11px] tracking-wide text-brand-muted uppercase">Registered by role</p>
        <dl className="mt-2 grid grid-cols-4 gap-2">
          {MEMBER_ROLES.map((r) => (
            <div key={r}>
              <dt className="truncate text-[11px] text-brand-muted">{ROLE_META[r].short}</dt>
              <dd className="text-[18px] leading-tight font-[450] text-brand-ink tabular-nums">
                {stats.by_role[r].toLocaleString("en-IN")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
