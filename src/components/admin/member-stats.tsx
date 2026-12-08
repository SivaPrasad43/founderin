import type { MemberStats as Stats } from "@/features/admin/queries"
import { MEMBER_ROLES, ROLE_META } from "@/lib/constants"

export function MemberStats({ stats }: { stats: Stats }) {
  const cards = [
    { label: "Sign-ups", value: stats.total },
    { label: "Registered", value: stats.registered },
    { label: "New · 7 days", value: stats.new_7d },
  ]
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:grid-cols-[repeat(3,1fr)_2fr]">
      {cards.map((c) => (
        <div key={c.label} className="rounded-[6px] border border-brand-stroke bg-white p-3 sm:p-4">
          <p className="truncate text-[10px] tracking-wide text-brand-muted uppercase sm:text-[11px]">{c.label}</p>
          <p className="mt-1 text-[22px] leading-none font-[450] text-brand-ink tabular-nums sm:mt-1.5 sm:text-[26px]">
            {c.value.toLocaleString("en-IN")}
          </p>
        </div>
      ))}
      <div className="col-span-3 rounded-[6px] border border-brand-stroke bg-white p-3 sm:p-4 lg:col-span-1">
        <p className="text-[10px] tracking-wide text-brand-muted uppercase sm:text-[11px]">Registered by role</p>
        <dl className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2">
          {MEMBER_ROLES.map((r) => (
            <div key={r} className="min-w-0 rounded-[4px] bg-brand-canvas px-2 py-1.5 lg:bg-transparent lg:p-0">
              <dt className="truncate text-[10px] text-brand-muted sm:text-[11px]">{ROLE_META[r].short}</dt>
              <dd className="text-[16px] leading-tight font-[450] text-brand-ink tabular-nums sm:text-[18px]">
                {stats.by_role[r].toLocaleString("en-IN")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
