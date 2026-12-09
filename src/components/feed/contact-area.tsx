import { Call02Icon, Clock01Icon, WhatsappIcon } from "@hugeicons/core-free-icons"
import { formatPhone } from "@/components/admin/format"
import { Icon } from "@/components/icon"
import type { Viewer } from "@/features/requests/queries"
import type { MemberCard } from "@/types/database"
import { ContactRequestButton } from "./contact-request-button"
import { BTN } from "./styles"

/** Call + WhatsApp links for a connected member. */
export function ContactLinks({ phone }: { phone: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[13px] font-medium text-brand-ink">{formatPhone(phone)}</span>
      <a href={`tel:${phone}`} className={BTN}>
        <Icon icon={Call02Icon} size={16} />
        Call
      </a>
      <a href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className={BTN}>
        <Icon icon={WhatsappIcon} size={16} />
        WhatsApp
      </a>
    </div>
  )
}

/** What the viewer can do to reach this member: phone if connected, else the investor request flow. */
export function ContactArea({ member, viewer }: { member: MemberCard; viewer: Viewer }) {
  if (member.id === viewer.profile.id) return null
  const phone = viewer.phones.get(member.id)
  if (phone) return <ContactLinks phone={phone} />
  if (!viewer.isInvestor || member.role === "investor") return null

  const status = viewer.sentStatus.get(member.id)
  if (status === "pending") return <Note icon>Request sent</Note>
  if (status === "declined") return <Note>Not accepted</Note>
  return <ContactRequestButton memberId={member.id} memberName={member.full_name || "this member"} />
}

function Note({ children, icon }: { children: React.ReactNode; icon?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-brand-muted">
      {icon && <Icon icon={Clock01Icon} size={14} />}
      {children}
    </span>
  )
}
