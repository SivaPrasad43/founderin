"use client"

import { useMemo, useState } from "react"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js"
import { Icon } from "@/components/icon"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { DEFAULT_PHONE_COUNTRY } from "@/features/profile/schema"
import { cn } from "@/lib/utils"

type Country = { code: CountryCode; name: string; dial: string; flag: string }

export function flagEmoji(code: string) {
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
}

export function useCountries(): Country[] {
  return useMemo(() => {
    const names = new Intl.DisplayNames(["en"], { type: "region" })
    return getCountries()
      .map((code) => ({
        code,
        name: names.of(code) ?? code,
        dial: `+${getCountryCallingCode(code)}`,
        flag: flagEmoji(code),
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [])
}

/** Split a stored E.164 number back into country + national number. */
function splitPhone(value: string | null | undefined): { country: CountryCode; national: string } {
  const parsed = value ? parsePhoneNumberFromString(value) : undefined
  return {
    country: parsed?.country ?? (DEFAULT_PHONE_COUNTRY as CountryCode),
    national: parsed?.nationalNumber ?? "",
  }
}

export function PhoneField({ defaultValue, error }: { defaultValue?: string | null; error?: string }) {
  const initial = splitPhone(defaultValue)
  const countries = useCountries()
  const [country, setCountry] = useState<CountryCode>(initial.country)
  const [national, setNational] = useState(initial.national)
  const [open, setOpen] = useState(false)
  const selected = countries.find((c) => c.code === country)

  return (
    <div className="grid gap-2.5">
      <Label htmlFor="phoneNumber" className="text-[12px] font-medium text-[#494C50]">
        WhatsApp Number
      </Label>
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`Country: ${selected?.name ?? country}`}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-[3px] border border-input bg-white px-3 text-[13px] text-brand-ink transition-colors hover:border-brand-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
            >
              <span aria-hidden className="text-[16px] leading-none">
                {selected?.flag}
              </span>
              <span className="tabular-nums">{selected?.dial}</span>
              <Icon icon={ArrowDown01Icon} size={14} className="text-brand-muted" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[280px] p-0">
            <Command>
              <CommandInput placeholder="Search country…" />
              <CommandList>
                <CommandEmpty>No country found.</CommandEmpty>
                <CommandGroup>
                  {countries.map((c) => (
                    <CommandItem
                      key={c.code}
                      value={`${c.name} ${c.dial} ${c.code}`}
                      data-checked={c.code === country}
                      onSelect={() => {
                        setCountry(c.code)
                        setOpen(false)
                      }}
                      className="text-[13px]"
                    >
                      <span aria-hidden>{c.flag}</span>
                      <span className="truncate">{c.name}</span>
                      <span className="ml-auto text-brand-muted tabular-nums">{c.dial}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={national}
          onChange={(e) => setNational(e.target.value)}
          placeholder={country === "IN" ? "98765 43210" : "Phone number"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "phone-error" : undefined}
          className={cn(
            "h-11 w-full min-w-0 rounded-[3px] border border-input bg-white px-3 text-[16px] sm:text-[13px] text-brand-ink outline-none transition-colors placeholder:text-brand-muted/70",
            "focus-visible:border-brand-blue aria-invalid:border-destructive",
          )}
        />
      </div>
      <input type="hidden" name="phoneCountry" value={country} />
      {error && (
        <p id="phone-error" className="text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
