import Link from "next/link"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Icon } from "@/components/icon"
import { BTN } from "./styles"

/** Newer / Older links for a page-numbered list. */
export function Pager({ basePath, page, hasMore }: { basePath: string; page: number; hasMore: boolean }) {
  if (page <= 1 && !hasMore) return null
  const href = (p: number) => (p <= 1 ? basePath : `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`)
  return (
    <nav aria-label="Pagination" className="flex justify-between gap-3">
      {page > 1 ? (
        <Link href={href(page - 1)} className={BTN}>
          <Icon icon={ArrowLeft01Icon} size={16} />
          Newer
        </Link>
      ) : (
        <span />
      )}
      {hasMore && (
        <Link href={href(page + 1)} className={BTN}>
          Older
          <Icon icon={ArrowRight01Icon} size={16} />
        </Link>
      )}
    </nav>
  )
}
