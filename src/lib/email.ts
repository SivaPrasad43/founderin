import "server-only"
import { headers } from "next/headers"
import nodemailer from "nodemailer"
import { createClient } from "@supabase/supabase-js"
import { publicEnv } from "@/lib/env"
import { getEmailEnv } from "@/lib/server-env"
import type { Database } from "@/types/database"

/**
 * Plain-text email to a member. Never throws: a failed notification must not
 * fail the action that triggered it (the in-app inbox is the source of truth).
 */
export async function emailMember(userId: string, subject: string, text: string) {
  const env = getEmailEnv()
  if (!env) {
    console.warn("[email] SMTP_* / SUPABASE_SERVICE_ROLE_KEY not set; skipping:", subject)
    return
  }
  try {
    // Service role bypasses RLS; used only to read the recipient's address.
    const admin = createClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await admin.from("profiles").select("email").eq("id", userId).maybeSingle()
    if (error || !data?.email) throw new Error(error?.message ?? "recipient has no email")

    await nodemailer
      .createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
      .sendMail({ from: env.SMTP_FROM, to: data.email, subject, text })
  } catch (err) {
    console.error("[email] failed:", subject, err)
  }
}

/** Absolute app URL for links in emails. Read during the request, before `after()`. */
export async function appUrl(path: string) {
  const origin = publicEnv.NEXT_PUBLIC_SITE_URL ?? (await headers()).get("origin") ?? ""
  return `${origin}${path}`
}
