import Link from "next/link"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Icon } from "@/components/icon"
import { memberListQuery, type MemberListParams } from "@/features/admin/params"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

export function Pagination({
  params,
  pageCount,
  total,
}: {
  params: MemberListParams
  pageCount: number
  total: number
}) {
  const page = Math.min(params.page, pageCount)
  const href = (p: number) => `${ROUTES.admin}${memberListQuery({ ...params, page: p })}`

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-[13px]">
      <p className="text-brand-muted">
        <span className="sm:hidden">
          <span className="font-medium text-brand-ink">{page}</span> / {pageCount}
          <span className="block text-[11px]">{total.toLocaleString("en-IN")} {total === 1 ? "member" : "members"}</span>
        </span>
        <span className="hidden sm:inline">
          Page <span className="font-medium text-brand-ink">{page}</span> of {pageCount} ·{" "}
          {total.toLocaleString("en-IN")} {total === 1 ? "member" : "members"}
        </span>
      </p>
      <div className="flex gap-2">
        <PageLink href={href(page - 1)} disabled={page <= 1} label="Previous page" icon={ArrowLeft01Icon} />
        <PageLink href={href(page + 1)} disabled={page >= pageCount} label="Next page" icon={ArrowRight01Icon} />
      </div>
    </nav>
  )
}

function PageLink({
  href,
  disabled,
  label,
  icon,
}: {
  href: string
  disabled: boolean
  label: string
  icon: typeof ArrowLeft01Icon
}) {
  const className = cn(
    "grid size-11 place-items-center rounded-[3px] sm:size-9 border border-brand-stroke bg-white text-brand-ink transition-colors",
    disabled ? "pointer-events-none opacity-40" : "hover:border-brand-blue/50 hover:text-brand-blue",
  )
  if (disabled) {
    return (
      <span aria-disabled className={className} aria-label={label}>
        <Icon icon={icon} size={16} />
      </span>
    )
  }
  return (
    <Link href={href} aria-label={label} className={className} scroll={false}>
      <Icon icon={icon} size={16} />
    </Link>
  )
}
