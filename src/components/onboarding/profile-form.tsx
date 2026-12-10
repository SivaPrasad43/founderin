"use client"

import { startTransition, useActionState, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Loading03Icon,
  Idea01Icon,
  Megaphone01Icon,
  MoneyBag02Icon,
  Rocket01Icon,
  Store01Icon,
} from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { Icon } from "@/components/icon"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AvatarPicker } from "@/components/onboarding/avatar-picker"
import { PhoneField, useCountries } from "@/components/onboarding/phone-field"
import { Textarea } from "@/components/ui/textarea"
import { BUSINESS_ABOUT_MAX, type ProfileFormState } from "@/features/profile/schema"
import {
  BUSINESS_ROLES,
  BUSINESS_STAGES,
  INDUSTRIES,
  LOOKING_FOR,
  MEMBER_ROLES,
  ROLE_META,
  type MemberRole,
} from "@/lib/constants"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import type { Profile } from "@/types/database"

const ROLE_ICONS = {
  founder: Rocket01Icon,
  business_owner: Store01Icon,
  aspiring_entrepreneur: Idea01Icon,
  promoter: Megaphone01Icon,
  investor: MoneyBag02Icon,
  associate: Briefcase01Icon,
} satisfies Record<MemberRole, unknown>

type ProfileFormProps = {
  action: (prev: ProfileFormState, formData: FormData) => Promise<ProfileFormState>
  submitLabel: string
  userId: string
  email: string | null
  /** The member's current row; null columns render as empty fields. */
  profile: Profile
}

export function ProfileForm({ action, submitLabel, userId, email, profile }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(action, { ok: false })
  const [role, setRole] = useState<MemberRole | undefined>(
    MEMBER_ROLES.find((r) => r === profile.role),
  )
  const [fullName, setFullName] = useState(profile.full_name ?? "")
  const [about, setAbout] = useState(profile.business_about ?? "")
  const [uploading, setUploading] = useState(false)
  const countries = useCountries()
  const errors = state.fieldErrors ?? {}
  // Registered members can't switch to or from investor (DB trigger 0009); only admins can.
  const roleLocked = Boolean(profile.onboarded_at)
  const isLockedOption = (value: MemberRole) =>
    roleLocked && (profile.role === "investor") !== (value === "investor")

  useEffect(() => {
    if (!state.message) return
    if (state.ok) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  return (
    <form
      action={formAction}
      // React resets a form after its action, which would wipe input on a validation error.
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => formAction(data))
      }}
      className="grid gap-6"
      noValidate
    >
      <AvatarPicker
        userId={userId}
        name={fullName}
        defaultUrl={profile.avatar_url}
        googleUrl={profile.google_avatar_url}
        error={state.fieldErrors?.avatarUrl}
        onUploadingChange={setUploading}
      />

      <TextField
        name="fullName"
        label="Full name"
        autoComplete="name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        maxLength={80}
        error={errors.fullName}
      />

      <TextField name="email" label="Email address" type="email" value={email ?? ""} readOnly />

      <PhoneField defaultValue={profile.phone} error={errors.phone} />

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="city"
          label="City"
          autoComplete="address-level2"
          defaultValue={profile.city ?? ""}
          maxLength={80}
          error={errors.city}
        />
        <SelectField
          name="country"
          label="Country"
          options={countries.map((c) => ({ value: c.code, label: c.name }))}
          defaultValue={profile.country}
          error={errors.country}
        />
      </div>

      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[12px] font-medium text-[#494C50]">Member category</legend>
        <RadioGroup
          name="role"
          value={role}
          onValueChange={(v) => setRole(v as MemberRole)}
          aria-invalid={Boolean(errors.role)}
          aria-describedby={errors.role ? "role-error" : undefined}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {MEMBER_ROLES.map((value) => {
            const meta = ROLE_META[value]
            const disabled = isLockedOption(value)
            return (
              <label
                key={value}
                htmlFor={`role-${value}`}
                className={cn(
                  "group relative flex cursor-pointer items-start gap-3 rounded-[4px] border border-input bg-white p-4 transition-colors",
                  "hover:border-brand-blue/50 has-[[data-state=checked]]:border-brand-blue has-[[data-state=checked]]:bg-brand-tint",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-orange",
                  disabled && "cursor-not-allowed opacity-50 hover:border-input",
                )}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[4px] bg-brand-canvas text-brand-ink transition-colors group-has-[[data-state=checked]]:bg-brand-blue group-has-[[data-state=checked]]:text-white">
                  <Icon icon={ROLE_ICONS[value]} size={18} />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="text-[13px] font-medium text-brand-ink">{meta.label}</span>
                  <span className="text-[12px] leading-snug text-brand-muted">{meta.description}</span>
                </span>
                <RadioGroupItem
                  id={`role-${value}`}
                  value={value}
                  disabled={disabled}
                  className="mt-0.5 focus-visible:ring-0"
                />
              </label>
            )
          })}
        </RadioGroup>
        <p className="text-[12px] text-brand-muted">
          {roleLocked
            ? "To change to or from Investor, contact the FounderIn team."
            : "After you register, only the FounderIn team can switch you to or from Investor."}
        </p>
        {errors.role && (
          <p id="role-error" className="text-[12px] text-destructive">
            {errors.role}
          </p>
        )}
      </fieldset>

      {role && BUSINESS_ROLES.includes(role) && (
        <Section title="Business information">
          <TextField
            name="businessName"
            label="Startup / business name (optional)"
            autoComplete="organization"
            defaultValue={profile.business_name ?? ""}
            maxLength={100}
            error={errors.businessName}
          />
          <SelectField
            name="industry"
            label="Industry / business sector"
            options={INDUSTRIES}
            defaultValue={profile.industry}
            error={errors.industry}
          />
          <SelectField
            name="businessStage"
            label="Current business stage"
            options={BUSINESS_STAGES}
            defaultValue={profile.business_stage}
            error={errors.businessStage}
          />
          <div className="grid gap-2.5">
            <Label htmlFor="businessAbout" className={LABEL}>
              About your business or idea
            </Label>
            <Textarea
              id="businessAbout"
              name="businessAbout"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              maxLength={BUSINESS_ABOUT_MAX}
              aria-invalid={Boolean(errors.businessAbout)}
              aria-describedby="businessAbout-hint"
              className="min-h-24 rounded-[3px] bg-white text-[16px] sm:text-[13px]"
            />
            <p
              id="businessAbout-hint"
              className={cn("text-[11px]", errors.businessAbout ? "text-destructive" : "text-brand-muted")}
            >
              {errors.businessAbout ?? `${about.length} / ${BUSINESS_ABOUT_MAX}`}
            </p>
          </div>
          <TextField
            name="website"
            label="Website / social profile (optional)"
            type="url"
            defaultValue={profile.website ?? ""}
            maxLength={200}
            error={errors.website}
          />
        </Section>
      )}

      {role === "investor" && (
        <Section title="Investor information">
          <TextField
            name="organisation"
            label="Organisation (optional)"
            autoComplete="organization"
            defaultValue={profile.organisation ?? ""}
            maxLength={100}
            error={errors.organisation}
          />
          <CheckboxGroup
            name="investmentSectors"
            label="Preferred investment sectors (optional)"
            options={INDUSTRIES}
            defaultValue={profile.investment_sectors}
            error={errors.investmentSectors}
          />
        </Section>
      )}

      {role === "associate" && (
        <Section title="Professional information">
          <TextField
            name="specialty"
            label="Area of expertise"
            defaultValue={profile.specialty ?? ""}
            maxLength={100}
            error={errors.specialty}
          />
          <TextField
            name="linkedinUrl"
            label="LinkedIn or portfolio URL (optional)"
            type="url"
            defaultValue={profile.linkedin_url ?? ""}
            maxLength={200}
            error={errors.linkedinUrl}
          />
        </Section>
      )}

      <CheckboxGroup
        name="lookingFor"
        label="What are you looking for through Founder In?"
        options={LOOKING_FOR}
        defaultValue={profile.looking_for}
        error={errors.lookingFor}
      />

      {!profile.terms_accepted_at && (
        <div className="grid gap-2">
          <label className="flex items-start gap-2.5 text-[13px] leading-snug text-brand-ink">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="mt-0.5 size-4 shrink-0 accent-brand-blue"
            />
            <span>
              I agree to the{" "}
              <Link href={ROUTES.terms} target="_blank" className="text-brand-blue underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href={ROUTES.privacy} target="_blank" className="text-brand-blue underline">
                Privacy Policy
              </Link>{" "}
              and consent to being contacted regarding my Founder In membership.
            </span>
          </label>
          {errors.consent && (
            <p id="consent-error" className="text-[12px] text-destructive">
              {errors.consent}
            </p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={pending || uploading}
        aria-busy={pending}
        className="group flex h-13 w-full items-center justify-between rounded-[3px] border border-brand-blue bg-brand-blue px-4 text-[13px] font-semibold text-white transition-[background-color,transform] hover:-translate-y-px hover:bg-brand-blue-dark active:translate-y-0 disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 sm:w-auto sm:min-w-[260px] sm:gap-10"
      >
        <span>{pending ? "Saving…" : submitLabel}</span>
        <Icon
          icon={pending ? Loading03Icon : ArrowUpRight01Icon}
          size={20}
          className={pending ? "animate-spin" : "transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"}
        />
      </button>

      <p role="status" aria-live="polite" className="sr-only">
        {state.message}
      </p>
    </form>
  )
}

const LABEL = "text-[12px] font-medium text-[#494C50]"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-l-2 border-brand-blue bg-[#F8F9FC] px-4 py-4 animate-in fade-in-0 slide-in-from-top-1">
      <h2 className="text-[13px] font-semibold text-brand-ink">{title}</h2>
      {children}
    </section>
  )
}

function TextField({
  name,
  label,
  error,
  ...props
}: React.ComponentProps<"input"> & { name: string; label: string; error?: string }) {
  return (
    <div className="grid content-start gap-2.5">
      <Label htmlFor={name} className={LABEL}>
        {label}
      </Label>
      <input
        id={name}
        name={name}
        type="text"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-11 w-full rounded-[3px] border border-input bg-white px-3 text-[16px] sm:text-[13px] text-brand-ink outline-none transition-colors read-only:bg-brand-canvas read-only:text-brand-muted focus-visible:border-brand-blue aria-invalid:border-destructive"
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function SelectField({
  name,
  label,
  options,
  defaultValue,
  error,
}: {
  name: string
  label: string
  options: readonly { value: string; label: string }[]
  defaultValue: string | null
  error?: string
}) {
  const id = `${name}-trigger`
  return (
    <div className="grid min-w-0 content-start gap-2.5">
      <Label htmlFor={id} className={LABEL}>
        {label}
      </Label>
      <Select name={name} defaultValue={defaultValue ?? undefined}>
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className="h-11 w-full min-w-0 rounded-[3px] bg-white text-[13px] data-[size=default]:h-11"
        >
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent position="popper" className="max-w-[calc(100vw-2rem)]">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p id={`${name}-error`} className="text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function CheckboxGroup({
  name,
  label,
  options,
  defaultValue,
  error,
}: {
  name: string
  label: string
  options: readonly { value: string; label: string }[]
  defaultValue: string[] | null
  error?: string
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className={cn(LABEL, "mb-3")}>{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-center gap-2.5 rounded-[4px] border border-input bg-white px-3 py-2.5 text-[13px] text-brand-ink has-checked:border-brand-blue has-checked:bg-brand-tint"
          >
            <input
              type="checkbox"
              name={name}
              value={o.value}
              defaultChecked={defaultValue?.includes(o.value)}
              className="size-4 shrink-0 accent-brand-blue"
            />
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-2 text-[12px] text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  )
}
