import { ROLE_META, type MemberRole } from "@/lib/constants"
import type { Profile } from "@/types/database"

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

export function roleLabel(role: Profile["role"]) {
  if (!role) return "—"
  // "mentor" remains in the DB enum but is no longer a category.
  return ROLE_META[role as MemberRole]?.short ?? role
}

export function optionLabel(options: readonly { value: string; label: string }[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value
}

export function formatLocation(city: string | null, country: string | null) {
  const name = country && /^[A-Z]{2}$/.test(country)
    ? new Intl.DisplayNames(["en"], { type: "region" }).of(country)
    : country
  return [city, name].filter(Boolean).join(", ") || "—"
}

/** Display a stored E.164 number with a space after the country code, e.g. +91 9876543210. */
export function formatPhone(phone: string | null) {
  if (!phone) return "—"
  const m = /^\+(91)(\d{10})$/.exec(phone)
  return m ? `+${m[1]} ${m[2]}` : phone
}

const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" })
const RELATIVE_STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.35],
  ["month", 12],
  ["year", Infinity],
]

/** "5 min. ago", "yesterday", "3 wk. ago". */
export function timeAgo(value: string, now = Date.now()) {
  let diff = (new Date(value).getTime() - now) / 1000
  for (const [unit, size] of RELATIVE_STEPS) {
    if (Math.abs(diff) < size) return relativeFormat.format(Math.round(diff), unit)
    diff /= size
  }
  return relativeFormat.format(Math.round(diff), "year")
}
