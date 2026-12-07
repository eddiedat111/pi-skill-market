import type { Listing, StoreData } from "./types";

/**
 * Demo seed data — realistic listings with plausible Pi prices.
 * These are DEMO listings, not real products. See README.
 * Prices are in Pi (π) only. Pi has no fiat peg in this app.
 */
export const SEED_LISTINGS: Listing[] = [
  {
    id: "lst-notion-freelancer",
    title: "Notion Freelancer OS — Client & Invoice Template",
    description:
      "A complete Notion workspace for freelancers: client CRM, project tracker, invoice generator and a weekly review dashboard. Duplicate it in one click and start billing the same day.",
    category: "template",
    pricePi: 12,
    sellerUsername: "lananh.design",
    sellerUid: "seed-seller-01",
    deliverable: "Notion duplicate link + 8-min setup walkthrough (in-app)",
    tags: ["notion", "freelance", "productivity"],
    createdAt: "2026-11-20T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
    sales: 47,
    ratingSum: 216,
    ratingCount: 46,
  },
  {
    id: "lst-prompt-viral",
    title: "120 Viral Shorts Hooks — Prompt Pack for Creators",
    description:
      "120 battle-tested prompt templates for 3-second hooks, story beats and CTAs for vertical short videos. Works with any LLM. Includes 20 niche-specific variants for food, tech and travel.",
    category: "prompt-pack",
    pricePi: 8,
    sellerUsername: "minh.creator",
    sellerUid: "seed-seller-02",
    deliverable: "PDF + Markdown prompt pack (in-app download)",
    tags: ["prompts", "shorts", "creator"],
    createdAt: "2026-11-22T08:00:00.000Z",
    updatedAt: "2026-11-28T08:00:00.000Z",
    sales: 132,
    ratingSum: 590,
    ratingCount: 121,
  },
  {
    id: "lst-nextjs-starter",
    title: "Next.js SaaS Starter — Auth, Billing UI, Dashboard",
    description:
      "Production-ready Next.js 16 + TypeScript starter: app router, protected routes, dashboard layout, settings pages and a clean component kit. No backend lock-in — plug in your own API.",
    category: "code-snippet",
    pricePi: 25,
    sellerUsername: "dat.dev",
    sellerUid: "seed-seller-03",
    deliverable: "ZIP source code + README (in-app download)",
    tags: ["nextjs", "typescript", "starter"],
    createdAt: "2026-11-15T08:00:00.000Z",
    updatedAt: "2026-12-03T08:00:00.000Z",
    sales: 28,
    ratingSum: 134,
    ratingCount: 27,
  },
  {
    id: "lst-figma-ui-kit",
    title: "Fintech Mobile UI Kit — 60 Figma Screens",
    description:
      "60 polished mobile screens for a fintech wallet app: onboarding, home, transfers, cards and settings. Auto-layout, variables and dark mode included.",
    category: "design-asset",
    pricePi: 18,
    sellerUsername: "lananh.design",
    sellerUid: "seed-seller-01",
    deliverable: "Figma community file link (in-app)",
    tags: ["figma", "fintech", "ui-kit"],
    createdAt: "2026-11-25T08:00:00.000Z",
    updatedAt: "2026-11-30T08:00:00.000Z",
    sales: 61,
    ratingSum: 285,
    ratingCount: 58,
  },
  {
    id: "lst-launch-checklist",
    title: "App Launch Checklist — 90 Steps from Build to Store",
    description:
      "The exact 90-step checklist used to ship 12 apps: pre-launch QA, store listing copy, screenshots, privacy policy, analytics, crash triage and day-one marketing tasks.",
    category: "checklist",
    pricePi: 5,
    sellerUsername: "dat.dev",
    sellerUid: "seed-seller-03",
    deliverable: "Interactive checklist (in-app) + printable PDF",
    tags: ["launch", "checklist", "indie"],
    createdAt: "2026-11-18T08:00:00.000Z",
    updatedAt: "2026-11-29T08:00:00.000Z",
    sales: 94,
    ratingSum: 430,
    ratingCount: 89,
  },
  {
    id: "lst-regex-cheatsheet",
    title: "Regex Power Pack — 200 Patterns + Visual Explainer",
    description:
      "200 ready-to-paste regex patterns for emails, URLs, dates, logs and validation, each with a plain-English explainer and test cases in JavaScript and Python.",
    category: "code-snippet",
    pricePi: 6,
    sellerUsername: "minh.creator",
    sellerUid: "seed-seller-02",
    deliverable: "Markdown + JSON pattern library (in-app download)",
    tags: ["regex", "javascript", "python"],
    createdAt: "2026-11-27T08:00:00.000Z",
    updatedAt: "2026-12-02T08:00:00.000Z",
    sales: 73,
    ratingSum: 340,
    ratingCount: 70,
  },
  {
    id: "lst-brand-kit",
    title: "Minimal Brand Kit — Logo, Palette & Social Templates",
    description:
      "A minimal brand starter: logo lockups, colour palette, typography scale and 12 social post templates in Figma and Canva formats.",
    category: "design-asset",
    pricePi: 15,
    sellerUsername: "lananh.design",
    sellerUid: "seed-seller-01",
    deliverable: "Figma file + Canva links (in-app)",
    tags: ["branding", "figma", "canva"],
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-04T08:00:00.000Z",
    sales: 19,
    ratingSum: 88,
    ratingCount: 18,
  },
  {
    id: "lst-seo-prompts",
    title: "SEO Content Prompts — 60 Prompts for Ranking Articles",
    description:
      "60 structured prompts for keyword research, outlines, meta descriptions and internal linking. Built for bloggers and small teams shipping 3 articles a week.",
    category: "prompt-pack",
    pricePi: 9,
    sellerUsername: "dat.dev",
    sellerUid: "seed-seller-03",
    deliverable: "Markdown prompt pack (in-app download)",
    tags: ["seo", "prompts", "blogging"],
    createdAt: "2026-11-30T08:00:00.000Z",
    updatedAt: "2026-12-05T08:00:00.000Z",
    sales: 41,
    ratingSum: 187,
    ratingCount: 39,
  },
];

export function seedStore(): StoreData {
  return { listings: SEED_LISTINGS, orders: [], reviews: [], audit: [] };
}
