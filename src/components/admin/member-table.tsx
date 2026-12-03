import Link from "next/link"
import { MemberAvatar } from "@/components/app/user-menu"
import { formatDate, formatPhone, roleLabel } from "@/components/admin/format"
import { StatusBadge } from "@/components/admin/status-badge"
import type { MemberListRow } from "@/features/admin/queries"
import { adminMemberPath } from "@/lib/routes"

export function MemberTable({ rows, backHref }: { rows: MemberListRow[]; backHref: string }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-[6px] border border-brand-stroke bg-white px-6 py-14 text-center">
        <p className="text-[14px] font-medium text-brand-ink">No members found</p>
        <p className="mt-1 text-[13px] text-brand-muted">Try a different search or clear the filters.</p>
      </div>
    )
  }

  const back = `?back=${encodeURIComponent(backHref)}`

  return (
    <div className="overflow-x-auto rounded-[6px] border border-brand-stroke bg-white">
      <table className="w-full min-w-[720px] text-left text-[13px]">
        <thead className="border-b border-brand-stroke bg-[#F8F9FC] text-[11px] tracking-wide text-brand-muted uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Member</th>
            <th scope="col" className="px-4 py-3 font-medium">Phone</th>
            <th scope="col" className="px-4 py-3 font-medium">Role</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-stroke">
          {rows.map((m) => {
            const name = m.full_name || m.email || "Member"
            return (
              <tr key={m.id} className="relative transition-colors hover:bg-brand-tint/60">
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <MemberAvatar name={name} avatarUrl={m.avatar_url} className="size-8" />
                    <div className="min-w-0">
                      <Link
                        href={`${adminMemberPath(m.id)}${back}`}
                        className="block truncate font-medium text-brand-ink after:absolute after:inset-0 hover:text-brand-blue focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand-orange"
                      >
                        {name}
                      </Link>
                      <p className="truncate text-[12px] text-brand-muted">{m.email ?? "—"}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-brand-ink tabular-nums">{formatPhone(m.phone)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-brand-ink">{roleLabel(m.role)}</td>
                <td className="px-4 py-3">
                  <StatusBadge registered={Boolean(m.onboarded_at)} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-brand-muted">{formatDate(m.created_at)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
