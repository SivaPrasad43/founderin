export const MEMBER_ROLES = [
  "founder",
  "business_owner",
  "aspiring_entrepreneur",
  "promoter",
  "investor",
  "associate",
] as const
export type MemberRole = (typeof MEMBER_ROLES)[number]

export const ROLE_META: Record<MemberRole, { label: string; short: string; description: string }> = {
  founder: {
    label: "Startup Founder / Co-founder",
    short: "Founder",
    description: "You're building a startup.",
  },
  business_owner: {
    label: "Business Owner / Entrepreneur",
    short: "Business Owner",
    description: "You own or run a business.",
  },
  aspiring_entrepreneur: {
    label: "Aspiring Entrepreneur",
    short: "Aspiring",
    description: "You have an idea or want to start something.",
  },
  promoter: {
    label: "Business Promoter / Partner",
    short: "Promoter",
    description: "You promote or partner in a business.",
  },
  investor: {
    label: "Investor",
    short: "Investor",
    description: "You back businesses and want to discover what's being built.",
  },
  associate: {
    label: "Professional / Associate",
    short: "Professional",
    description: "You offer expertise or services that help businesses grow.",
  },
}

/** Categories that fill in the business section. */
export const BUSINESS_ROLES: readonly MemberRole[] = ["founder", "business_owner", "aspiring_entrepreneur", "promoter"]

export const INDUSTRIES = [
  { value: "technology", label: "Technology & AI" },
  { value: "retail", label: "Retail & E-commerce" },
  { value: "consumer-products", label: "Consumer Products & FMCG" },
  { value: "food-beverage", label: "Food & Beverage" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "healthcare", label: "Healthcare & Wellness" },
  { value: "education", label: "Education" },
  { value: "construction-real-estate", label: "Construction & Real Estate" },
  { value: "travel-hospitality", label: "Travel & Hospitality" },
  { value: "financial-services", label: "Financial Services" },
  { value: "professional-services", label: "Professional Services" },
  { value: "trading-distribution", label: "Trading & Distribution" },
  { value: "agriculture", label: "Agriculture" },
  { value: "other", label: "Other" },
] as const

export const BUSINESS_STAGES = [
  { value: "idea", label: "Idea Stage — Have an idea, yet to start." },
  { value: "planning", label: "Planning & Validation — Researching or planning the opportunity." },
  { value: "development", label: "Development & Setup — Developing a product/service or setting up operations." },
  { value: "launched", label: "Recently Launched — Started operations and acquiring initial customers." },
  { value: "revenue", label: "Operational & Revenue Generating — Actively operating with paying customers." },
  { value: "established", label: "Established Business — Consistent, established operations." },
  { value: "growth", label: "Growth & Expansion — Scaling, entering new markets or adding locations." },
  { value: "transformation", label: "Business Transformation — Restructuring, modernising or repositioning." },
] as const

export const LOOKING_FOR = [
  { value: "visibility", label: "Business & Startup Visibility" },
  { value: "funding", label: "Funding & Investment Opportunities" },
  { value: "growth", label: "Business Growth & Expansion" },
  { value: "networking", label: "Networking & Connections" },
  { value: "partners", label: "Co-founders & Business Partners" },
  { value: "structuring", label: "Business Structuring & Systems" },
  { value: "mentorship", label: "Mentorship & Guidance" },
  { value: "technology", label: "Technology & Automation" },
  { value: "hiring", label: "Talent & Hiring" },
  { value: "collaborations", label: "Business Collaborations" },
] as const

export const JOURNEY_STEPS = [
  { number: "01", name: "Build your presence" },
  { number: "02", name: "Share your journey" },
  { number: "03", name: "Get discovered" },
] as const

export const INFO_DIALOGS = {
  platform: {
    label: "The platform / 01",
    heading: "Progress, made visible.",
    description:
      "FounderIn is being developed as a dedicated space to showcase startups, share founder journeys, and build investor-ready startup profiles over time. The platform is currently in its early community phase.",
  },
  investors: {
    label: "For investors / 02",
    heading: "Discover what’s being built.",
    description:
      "FounderIn aims to help investors find emerging startups through founder updates, structured company profiles, and evidence of progress. Investor discovery features are planned; this page does not imply an existing investor network.",
  },
} as const

export const ROADMAP = [
  {
    status: "live",
    title: "Founding community",
    description: "Meet early members on WhatsApp and help shape the platform.",
  },
  {
    status: "next",
    title: "Startup profiles",
    description: "A structured home for what you're building — team, traction, milestones.",
  },
  {
    status: "planned",
    title: "Journey updates",
    description: "Document progress publicly and build a visible track record.",
  },
  {
    status: "planned",
    title: "Discovery",
    description: "Help the right investors, mentors and specialists find you.",
  },
] as const
