// Self-check for the registration rules: node scripts/check-profile-schema.mjs
import assert from "node:assert/strict"
import { registerHooks } from "node:module"

registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith("@/")
      ? next(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context)
      : next(specifier, context),
})
const { profileFormSchema } = await import("../src/features/profile/schema.ts")

const common = {
  fullName: "Test Member",
  phoneCountry: "IN",
  phoneNumber: "9876543210",
  city: "Kochi",
  country: "IN",
  lookingFor: ["funding"],
}
const errors = (input) =>
  profileFormSchema.safeParse(input).error?.issues.map((i) => String(i.path[0])).sort() ?? []
const business = { industry: "education", businessStage: "idea", businessAbout: "An idea." }

for (const role of ["founder", "business_owner", "aspiring_entrepreneur", "promoter"]) {
  assert.deepEqual(errors({ ...common, role }), ["businessAbout", "businessStage", "industry"])
  assert.deepEqual(errors({ ...common, role, ...business }), [])
}
assert.deepEqual(errors({ ...common, role: "investor" }), [])
assert.deepEqual(errors({ ...common, role: "associate" }), ["specialty"])
assert.deepEqual(errors({ ...common, role: "investor", city: "", country: "XX", lookingFor: [] }), ["city", "country", "lookingFor"])
assert.deepEqual(errors({ ...common, role: "mentor" }), ["role"])

const founder = { ...common, role: "founder", ...business }
assert.deepEqual(errors({ ...founder, businessAbout: "a".repeat(301) }), ["businessAbout"])
assert.deepEqual(errors({ ...founder, businessAbout: "a\r\n".repeat(150) }), [])
assert.deepEqual(errors({ ...founder, website: "javascript:alert(1)" }), ["website"])
assert.equal(profileFormSchema.parse({ ...founder, website: "example.com" }).website, "https://example.com/")

const switched = profileFormSchema.parse({ ...common, role: "investor", ...business, specialty: "x" })
assert.equal(switched.industry, null)
assert.equal(switched.specialty, null)
assert.equal("investor_type" in switched, false)

console.log("profile schema checks passed")
