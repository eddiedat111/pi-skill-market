import { describe, expect, it } from "vitest";
import { searchListings, validateListingDraft } from "@/lib/search";
import type { Listing } from "@/lib/types";

const base: Listing = {
  id: "lst-1", title: "Notion Freelancer OS", description: "A complete Notion workspace for freelancers",
  category: "template", pricePi: 12, sellerUsername: "lananh.design", sellerUid: "s1",
  deliverable: "Notion link", tags: ["notion", "freelance"],
  createdAt: "2026-11-20T08:00:00.000Z", updatedAt: "2026-12-01T08:00:00.000Z",
  sales: 47, ratingSum: 216, ratingCount: 46,
};

const listings: Listing[] = [
  base,
  { ...base, id: "lst-2", title: "120 Viral Shorts Hooks", description: "Prompt pack for creators",
    category: "prompt-pack", pricePi: 8, sellerUsername: "minh.creator", sellerUid: "s2",
    tags: ["prompts", "shorts"], createdAt: "2026-11-22T08:00:00.000Z", sales: 132, ratingSum: 590, ratingCount: 121 },
  { ...base, id: "lst-3", title: "Next.js SaaS Starter", description: "Production starter kit",
    category: "code-snippet", pricePi: 25, sellerUsername: "dat.dev", sellerUid: "s3",
    tags: ["nextjs"], createdAt: "2026-11-15T08:00:00.000Z", sales: 28, ratingSum: 134, ratingCount: 27 },
  { ...base, id: "lst-4", title: "Regex Power Pack", description: "200 regex patterns",
    category: "code-snippet", pricePi: 6, sellerUsername: "minh.creator", sellerUid: "s2",
    tags: ["regex"], createdAt: "2026-11-27T08:00:00.000Z", sales: 73, ratingSum: 340, ratingCount: 70 },
];

describe("searchListings", () => {
  it("matches all words across title/description/seller/tags", () => {
    expect(searchListings(listings, { query: "notion freelance" }).map((l) => l.id)).toEqual(["lst-1"]);
    expect(searchListings(listings, { query: "minh" }).map((l) => l.id).sort()).toEqual(["lst-2", "lst-4"]);
    expect(searchListings(listings, { query: "nope" })).toEqual([]);
  });
  it("filters by category and price range", () => {
    expect(searchListings(listings, { category: "code-snippet" }).map((l) => l.id).sort()).toEqual(["lst-3", "lst-4"]);
    expect(searchListings(listings, { minPrice: 10, maxPrice: 20 }).map((l) => l.id)).toEqual(["lst-1"]);
  });
  it("filters by minimum rating", () => {
    // lst-2 avg 4.88, lst-4 avg 4.86, lst-1 avg 4.70, lst-3 avg 4.96
    expect(searchListings(listings, { minRating: 4.9 }).map((l) => l.id).sort()).toEqual(["lst-3"]);
  });
  it("sorts by popularity (sales desc), price and newest", () => {
    expect(searchListings(listings, { sort: "popular" }).map((l) => l.id)).toEqual(["lst-2", "lst-4", "lst-1", "lst-3"]);
    expect(searchListings(listings, { sort: "price-asc" }).map((l) => l.id)).toEqual(["lst-4", "lst-2", "lst-1", "lst-3"]);
    expect(searchListings(listings, { sort: "newest" }).map((l) => l.id)).toEqual(["lst-4", "lst-2", "lst-1", "lst-3"]);
  });
});

describe("validateListingDraft", () => {
  it("accepts a valid draft", () => {
    expect(validateListingDraft({
      title: "Good title", description: "A description that is long enough",
      category: "template", pricePi: 5, deliverable: "Download link",
    })).toEqual([]);
  });
  it("rejects short title/description, bad category, non-positive or huge price", () => {
    const errors = validateListingDraft({
      title: "ab", description: "short", category: "nft", pricePi: 0, deliverable: "",
    });
    expect(errors.length).toBeGreaterThanOrEqual(5);
    expect(validateListingDraft({
      title: "Good title", description: "A description that is long enough",
      category: "template", pricePi: 99999, deliverable: "x",
    })).toContain("Price must be at most 10,000 Pi");
  });
});
