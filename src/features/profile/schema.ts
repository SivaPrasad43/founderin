import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js"
import { z } from "zod"
import { BUSINESS_ROLES, BUSINESS_STAGES, INDUSTRIES, LOOKING_FOR, MEMBER_ROLES } from "@/lib/constants"

const values = (options: readonly { value: string }[]) => options.map((o) => o.value) as [string, ...string[]]

export const DEFAULT_PHONE_COUNTRY = "IN"
export const BUSINESS_ABOUT_MAX = 300

export const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const

const text = (max: number) =>
  z.string().trim().max(max, { error: `Keep this under ${max} characters.` }).default("")

/** Optional http(s) link; "example.com" is accepted and gets https://. */
const link = text(200).transform((value, ctx) => {
  if (!value) return null
  const href = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
  const url = URL.canParse(href) ? new URL(href) : null
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) {
    ctx.addIssue({ code: "custom", message: "Enter a valid web address." })
    return z.NEVER
  }
  return url.href
})

export const profileFormSchema = z
  .object({
    fullName: z
      .string({ error: "Enter your name." })
      .trim()
      .min(2, { error: "Enter your name." })
      .max(80, { error: "Keep your name under 80 characters." }),
    phoneCountry: z.string().default(DEFAULT_PHONE_COUNTRY),
    phoneNumber: z.string().trim().default(""),
    avatarUrl: z.url().optional(),
    city: text(80),
    country: z.string().default(""),
    role: z.enum(MEMBER_ROLES, { error: "Choose your member category." }),
    businessName: text(100),
    industry: z.enum(values(INDUSTRIES)).optional(),
    businessStage: z.enum(values(BUSINESS_STAGES)).optional(),
    // Browsers submit newlines as \r\n; count them as one, like the textarea does.
    businessAbout: z
      .string()
      .default("")
      .transform((v) => v.replace(/\r\n/g, "\n").trim())
      .pipe(z.string().max(BUSINESS_ABOUT_MAX, { error: `Keep this under ${BUSINESS_ABOUT_MAX} characters.` })),
    website: link,
    organisation: text(100),
    investmentSectors: z.array(z.enum(values(INDUSTRIES))).default([]),
    specialty: text(100),
    linkedinUrl: link,
    lookingFor: z.array(z.enum(values(LOOKING_FOR))).default([]),
  })
  .superRefine((value, ctx) => {
    const require = (ok: unknown, path: string, message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path: [path], message })
    }
    const country = isSupportedCountry(value.phoneCountry) ? value.phoneCountry : undefined
    const phone = country ? parsePhoneNumberFromString(value.phoneNumber, country) : undefined
    if (!value.phoneNumber) require(false, "phone", "Enter your WhatsApp number.")
    else require(phone?.isValid(), "phone", "Enter a valid WhatsApp number.")
    require(value.city, "city", "Enter your city.")
    require(isSupportedCountry(value.country), "country", "Select your country.")
    if (BUSINESS_ROLES.includes(value.role)) {
      require(value.industry, "industry", "Select your industry.")
      require(value.businessStage, "businessStage", "Select your business stage.")
      require(value.businessAbout, "businessAbout", "Tell us about your business or idea.")
    }
    if (value.role === "associate") require(value.specialty, "specialty", "Enter your area of expertise.")
    require(value.lookingFor.length, "lookingFor", "Select at least one.")
  })
  .transform((value) => {
    // Fields from other categories are cleared, so switching category leaves no stale data.
    const business = BUSINESS_ROLES.includes(value.role)
    const investor = value.role === "investor"
    const associate = value.role === "associate"
    return {
      full_name: value.fullName,
      // superRefine guarantees a valid number here.
      phone: parsePhoneNumberFromString(value.phoneNumber, value.phoneCountry as never)!.number as string,
      avatar_url: value.avatarUrl ?? null,
      city: value.city,
      country: value.country,
      role: value.role,
      business_name: business ? value.businessName || null : null,
      industry: business ? (value.industry ?? null) : null,
      business_stage: business ? (value.businessStage ?? null) : null,
      business_about: business ? value.businessAbout : null,
      website: business ? value.website : null,
      organisation: investor ? value.organisation || null : null,
      investment_sectors: investor ? value.investmentSectors : null,
      // investor_type is no longer collected; only clear it when the DB constraint requires it.
      ...(investor ? {} : { investor_type: null }),
      specialty: associate ? value.specialty : null,
      linkedin_url: associate ? value.linkedinUrl : null,
      looking_for: value.lookingFor,
    }
  })

export const PROFILE_FIELDS = [
  "fullName", "phone", "avatarUrl", "city", "country", "role", "businessName", "industry",
  "businessStage", "businessAbout", "website", "organisation", "investmentSectors", "specialty",
  "linkedinUrl", "lookingFor", "consent",
] as const
export type ProfileField = (typeof PROFILE_FIELDS)[number]

export type ProfileFormState = {
  ok: boolean
  message?: string
  fieldErrors?: Partial<Record<ProfileField, string>>
}

/** Registered, and has saved the current registration form (which records consent). */
export function isProfileComplete(
  profile: { onboarded_at: string | null; terms_accepted_at: string | null } | null,
) {
  return Boolean(profile?.onboarded_at && profile.terms_accepted_at)
}

/** Storage path prefix a member may use for their photo. */
export function avatarFolderUrl(supabaseUrl: string, userId: string) {
  return `${supabaseUrl}/storage/v1/object/public/avatars/${userId}/`
}
