import "server-only"
import { z } from "zod"

/** Server-only env. Never import from a Client Component. */
const serverSchema = z.object({
  WHATSAPP_COMMUNITY_URL: z
    .url()
    .refine((url) => /^https:\/\/(chat\.whatsapp\.com|wa\.me|whatsapp\.com)\//.test(url), {
      message: "Must be a WhatsApp invite URL",
    }),
})

export function getServerEnv() {
  const parsed = serverSchema.safeParse({
    WHATSAPP_COMMUNITY_URL: process.env.WHATSAPP_COMMUNITY_URL,
  })
  if (!parsed.success) {
    const keys = [...new Set(parsed.error.issues.map((i) => i.path.join(".")))].join(", ")
    throw new Error(`Missing or invalid environment variables: ${keys}.`)
  }
  return parsed.data
}

const emailSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  SMTP_FROM: z.string().min(3),
  // Only used server-side to look up a notification recipient's email.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

/** Email settings, or null when not configured (notifications are then skipped). */
export function getEmailEnv() {
  const parsed = emailSchema.safeParse({
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT || undefined,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  })
  return parsed.success ? parsed.data : null
}
