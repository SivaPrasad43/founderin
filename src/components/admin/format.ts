import { INVESTOR_TYPES, ROLE_META, SPECIALTIES, type MemberRole } from "@/lib/constants"

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
})

const dateTimeFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
})

export function formatDate(value: string | null) {
  return value ? dateFormat.format(new Date(value)) : "—"
}

export function formatDateTime(value: string | null) {
  return value ? `${dateTimeFormat.format(new Date(value))} IST` : "—"
}

export function roleLabel(role: MemberRole | null) {
  return role ? ROLE_META[role].short : "—"
}

/** Investor type or associate specialty label, if any. */
export function roleDetailLabel(investorType: string | null, specialty: string | null) {
  if (investorType) return INVESTOR_TYPES.find((t) => t.value === investorType)?.label ?? investorType
  if (specialty) return SPECIALTIES.find((s) => s.value === specialty)?.label ?? specialty
  return null
}

/** Display a stored E.164 number with a space after the country code, e.g. +91 9876543210. */
export function formatPhone(phone: string | null) {
  if (!phone) return "—"
  const m = /^\+(91)(\d{10})$/.exec(phone)
  return m ? `+${m[1]} ${m[2]}` : phone
}
