// Self-check for feed validation: node scripts/check-feed-schema.mjs
import assert from "node:assert/strict"
const { postFormSchema, contactRequestSchema, isOwnPostImage, POST_BODY_MAX } = await import(
  "../src/features/feed/schema.ts"
)

const ok = (schema, input) => schema.safeParse(input).success

assert.equal(ok(postFormSchema, { body: "Hello" }), true)
assert.equal(ok(postFormSchema, { body: "   " }), false)
assert.equal(ok(postFormSchema, {}), false)
assert.equal(ok(postFormSchema, { body: "a".repeat(POST_BODY_MAX + 1) }), false)
assert.equal(ok(postFormSchema, { body: "a\r\n".repeat(POST_BODY_MAX / 2) }), true)
assert.equal(ok(postFormSchema, { body: "x", imageUrl: "not a url" }), false)

const uuid = "8f14e45f-ceea-4e7a-9b1c-1e5f0b1c2d3e"
assert.equal(ok(contactRequestSchema, { memberId: uuid }), true)
assert.equal(contactRequestSchema.parse({ memberId: uuid, note: "  hi  " }).note, "hi")
assert.equal(ok(contactRequestSchema, { memberId: uuid, note: "a".repeat(301) }), false)
assert.equal(ok(contactRequestSchema, { memberId: "abc" }), false)

const base = "https://p.supabase.co"
const own = `${base}/storage/v1/object/public/post-images/${uuid}/x.jpg`
assert.equal(isOwnPostImage(own, base, uuid), true)
assert.equal(isOwnPostImage(own, base, "other-user"), false)
assert.equal(isOwnPostImage(`${base}/storage/v1/object/public/post-images/${uuid}/../y/x.jpg`, base, uuid), false)
assert.equal(isOwnPostImage("https://evil.example/x.jpg", base, uuid), false)

console.log("feed schema checks passed")
