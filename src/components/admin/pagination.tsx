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
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 text-[13px]">
      <p className="text-brand-muted">
        Page <span className="font-medium text-brand-ink">{page}</span> of {pageCount} ·{" "}
        {total.toLocaleString("en-IN")} {total === 1 ? "member" : "members"}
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
    "grid size-9 place-items-center rounded-[3px] border border-brand-stroke bg-white text-brand-ink transition-colors",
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
