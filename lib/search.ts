import type { Category, Listing } from "./types";

export interface SearchFilters {
  query?: string;
  category?: Category | "all";
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: "popular" | "price-asc" | "price-desc" | "newest" | "rating";
}

function average(l: Listing): number {
  return l.ratingCount === 0 ? 0 : l.ratingSum / l.ratingCount;
}

/** Pure: search + filter + sort listings. */
export function searchListings(listings: Listing[], f: SearchFilters): Listing[] {
  const q = (f.query ?? "").trim().toLowerCase();
  let out = listings.filter((l) => {
    if (f.category && f.category !== "all" && l.category !== f.category) return false;
    if (f.minPrice !== undefined && l.pricePi < f.minPrice) return false;
    if (f.maxPrice !== undefined && l.pricePi > f.maxPrice) return false;
    if (f.minRating !== undefined && average(l) < f.minRating) return false;
    if (q) {
      const hay = `${l.title} ${l.description} ${l.sellerUsername} ${l.tags.join(" ")}`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });

  switch (f.sort ?? "popular") {
    case "price-asc":
      out = [...out].sort((a, b) => a.pricePi - b.pricePi);
      break;
    case "price-desc":
      out = [...out].sort((a, b) => b.pricePi - a.pricePi);
      break;
    case "newest":
      out = [...out].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
      break;
    case "rating":
      out = [...out].sort((a, b) => average(b) - average(a));
      break;
    case "popular":
    default:
      out = [...out].sort((a, b) => b.sales - a.sales);
      break;
  }
  return out;
}

/** Pure: validate a listing draft before creation / update. */
export function validateListingDraft(d: {
  title?: string;
  description?: string;
  category?: string;
  pricePi?: number;
  deliverable?: string;
}): string[] {
  const errors: string[] = [];
  if (!d.title || d.title.trim().length < 3) errors.push("Title must be at least 3 characters");
  if (!d.description || d.description.trim().length < 20)
    errors.push("Description must be at least 20 characters");
  if (!["template", "prompt-pack", "code-snippet", "design-asset", "checklist"].includes(d.category ?? ""))
    errors.push("Category is invalid");
  if (d.pricePi === undefined || !Number.isFinite(d.pricePi) || d.pricePi <= 0)
    errors.push("Price must be a positive number of Pi");
  if (d.pricePi !== undefined && d.pricePi > 10000) errors.push("Price must be at most 10,000 Pi");
  if (!d.deliverable || d.deliverable.trim().length < 3)
    errors.push("Deliverable must describe what the buyer receives");
  return errors;
}
