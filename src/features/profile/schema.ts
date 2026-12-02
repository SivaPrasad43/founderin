import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js"
import { z } from "zod"
import { INVESTOR_TYPES, MEMBER_ROLES, SPECIALTIES } from "@/lib/constants"

const investorTypeValues = INVESTOR_TYPES.map((t) => t.value) as [string, ...string[]]
const specialtyValues = SPECIALTIES.map((s) => s.value) as [string, ...string[]]

export const DEFAULT_PHONE_COUNTRY = "IN"

export const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const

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
    role: z.enum(MEMBER_ROLES, { error: "Choose how you'll take part." }),
    investorType: z.enum(investorTypeValues).optional(),
    specialty: z.enum(specialtyValues).optional(),
  })
  .superRefine((value, ctx) => {
    const country = isSupportedCountry(value.phoneCountry) ? value.phoneCountry : undefined
    const phone = country ? parsePhoneNumberFromString(value.phoneNumber, country) : undefined
    if (!value.phoneNumber) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter your phone number." })
    } else if (!phone?.isValid()) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a valid phone number." })
    }
    if (value.role === "investor" && !value.investorType) {
      ctx.addIssue({ code: "custom", path: ["investorType"], message: "Select investor type." })
    }
    if (value.role === "associate" && !value.specialty) {
      ctx.addIssue({ code: "custom", path: ["specialty"], message: "Select your expertise." })
    }
  })
  .transform((value) => ({
    full_name: value.fullName,
    // superRefine guarantees a valid number here.
    phone: parsePhoneNumberFromString(value.phoneNumber, value.phoneCountry as never)!.number,
    avatar_url: value.avatarUrl ?? null,
    role: value.role,
    investor_type: value.role === "investor" ? (value.investorType ?? null) : null,
    specialty: value.role === "associate" ? (value.specialty ?? null) : null,
  }))

export const PROFILE_FIELDS = ["fullName", "phone", "avatarUrl", "role", "investorType", "specialty"] as const
export type ProfileField = (typeof PROFILE_FIELDS)[number]

export type ProfileFormState = {
  ok: boolean
  message?: string
  fieldErrors?: Partial<Record<ProfileField, string>>
}

/** Storage path prefix a member may use for their photo. */
export function avatarFolderUrl(supabaseUrl: string, userId: string) {
  return `${supabaseUrl}/storage/v1/object/public/avatars/${userId}/`
}
